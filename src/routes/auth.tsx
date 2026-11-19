import { createFileRoute, Link, useRouteContext } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQuery } from '@tanstack/react-query';
import { LockKeyhole, LogOut } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AccessForm } from '@/components/campus/AccessForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getOwnAccount } from '@/lib/account.functions';
import { passwordLinkType, validNewPassword } from '@/lib/account-rules';
import type { SignIn } from '@/components/campus/contracts';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Acceso individual | Academia Fernando Zea' },
    { name: 'description', content: 'Acceso por invitación y recuperación de cuenta de Academia Fernando Zea.' },
    { property: 'og:title', content: 'Acceso individual | Academia Fernando Zea' },
    { property: 'og:description', content: 'Acceso seguro para participantes invitados a Academia Fernando Zea.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: AccountAccess,
});

const signIn: SignIn = async ({ email, password }) => {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { status: error.status && error.status >= 500 ? 'unavailable' : 'denied' };
    const { data, error: verificationError } = await supabase.auth.getUser();
    return { status: data.user && !verificationError ? 'accepted' : 'denied' };
  } catch { return { status: 'unavailable' }; }
};

export function AccountAccess({ recovery = false }: { recovery?: boolean }) {
  const { queryClient } = useRouteContext({ from: '__root__' });
  const [identity, setIdentity] = useState<{ id: string; email?: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [forgot, setForgot] = useState(false);
  const [activation, setActivation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const readAccount = useServerFn(getOwnAccount);
  const account = useQuery({ queryKey: ['own-account', identity?.id], queryFn: () => readAccount(), enabled: !!identity && !activation, retry: false });

  async function refreshIdentity() {
    const { data, error } = await supabase.auth.getUser();
    setIdentity(error ? null : data.user);
    setChecking(false);
  }

  useEffect(() => {
    const link = passwordLinkType(window.location.hash);
    if (link || recovery) setActivation(true);
    void refreshIdentity().catch(() => { setIdentity(null); setChecking(false); });
  }, [recovery]);

  async function submitRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setMessage(error ? 'No se pudo enviar la solicitud. Intenta más tarde.' : 'Si existe una cuenta para este correo, recibirás un enlace para recuperar tu contraseña.');
    } catch { setMessage('No se pudo enviar la solicitud. Intenta más tarde.'); }
    finally { setBusy(false); }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get('password') ?? '');
    if (!validNewPassword(password, String(data.get('confirmation') ?? ''))) {
      setMessage('Las contraseñas deben coincidir y tener al menos 8 caracteres.'); return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { setMessage('No se pudo guardar la contraseña. Solicita un nuevo enlace.'); return; }
      form.reset();
      window.history.replaceState(null, '', window.location.pathname);
      setActivation(false);
      setMessage('Tu contraseña se guardó.');
      await refreshIdentity();
    } catch { setMessage('No se pudo guardar la contraseña. Intenta más tarde.'); }
    finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) { setMessage('No se pudo cerrar la sesión. Intenta de nuevo.'); return; }
      setIdentity(null);
      setMessage('');
    } catch { setMessage('No se pudo cerrar la sesión. Intenta de nuevo.'); }
    finally { setBusy(false); }
  }

  if (checking) return <main className="flex min-h-screen items-center justify-center bg-background text-foreground"><p role="status">Comprobando tu cuenta…</p></main>;
  if (!identity && !forgot && !activation) return <AccessForm signIn={signIn} onAccepted={() => void refreshIdentity()} title="Acceso individual" footer={<>
      <Button variant="link" onClick={() => { setForgot(true); setMessage(''); }}>Olvidé mi contraseña</Button>
      <Button asChild variant="link"><Link to="/">Volver a Fernando Zea</Link></Button>
  </>} />;

  return <main data-academy-mobile className="flex min-h-dvh items-center justify-center bg-background px-6 py-12 text-foreground">
    <div className="w-full max-w-md space-y-6">
      <LockKeyhole aria-hidden="true" className="size-8 text-primary" />
      <p className="text-sm text-muted-foreground">Academia Fernando Zea</p>
      <h1 className="font-display text-3xl font-semibold">{activation ? 'Crear contraseña' : forgot ? 'Recuperar contraseña' : 'Mi cuenta'}</h1>
      {activation ? identity ? <form onSubmit={savePassword} className="space-y-5">
        <div className="space-y-2"><Label htmlFor="new-password">Nueva contraseña</Label><Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={busy} /></div>
        <div className="space-y-2"><Label htmlFor="confirm-password">Confirmar contraseña</Label><Input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" minLength={8} required disabled={busy} /></div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Guardar contraseña'}</Button>
      </form> : <p>El enlace no es válido o ha caducado. Solicita una nueva invitación o recupera tu contraseña.</p> : forgot ? <form onSubmit={submitRecovery} className="space-y-5">
        <div className="space-y-2"><Label htmlFor="recovery-email">Correo electrónico</Label><Input id="recovery-email" name="email" type="email" autoComplete="email" required disabled={busy} /></div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Enviando…' : 'Enviar enlace'}</Button>
      </form> : <>
        <p className="break-words text-muted-foreground">{identity?.email}</p>
        <p>{account.isPending ? 'Cargando perfil…' : account.data?.profile?.preferred_name || account.data?.profile?.full_name || 'No se pudo cargar tu perfil.'}</p>
        {!account.isPending && (
          <p className="text-sm text-muted-foreground">
            {account.data?.isAdmin === true
              ? 'Rol de la Academia: Administrador'
              : account.data?.isAdmin === false
                ? 'Esta cuenta no tiene el rol de administrador de la Academia.'
                : 'No se pudo verificar tu rol en la Academia.'}
          </p>
        )}
        {account.data?.isAdmin === true && (
          <Button asChild><Link to="/academia/admin">Abrir panel administrativo</Link></Button>
        )}
        <Button variant="outline" disabled={busy} onClick={() => void logout()}><LogOut aria-hidden="true" />Cerrar sesión</Button>
      </>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
      {(forgot || activation) && <Button variant="link" onClick={() => { setForgot(false); setActivation(false); setMessage(''); }}>Volver al acceso</Button>}
      <Button asChild variant="link"><Link to="/">Volver a Fernando Zea</Link></Button>
    </div>
  </main>;
}