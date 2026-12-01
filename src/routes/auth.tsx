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
    { title: 'Acceso individual | Academia de Oratoria Fernando Zea' },
    { name: 'description', content: 'Acceso por invitación y recuperación de cuenta de Academia de Oratoria Fernando Zea.' },
    { property: 'og:title', content: 'Acceso individual | Academia de Oratoria Fernando Zea' },
    { property: 'og:description', content: 'Acceso seguro para participantes invitados a Academia de Oratoria Fernando Zea.' },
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

export function AccountAccess({ recovery = false, requestRecovery = false }: { recovery?: boolean; requestRecovery?: boolean }) {
  const { queryClient } = useRouteContext({ from: '__root__' });
  const [identity, setIdentity] = useState<{ id: string; email?: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [forgot, setForgot] = useState(requestRecovery);
  const [activation, setActivation] = useState(false);
  const [passwordUserId, setPasswordUserId] = useState<string | null>(null);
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
    const hash = window.location.hash;
    const link = passwordLinkType(hash);
    const hashToken = link ? new URLSearchParams(hash.slice(1)).get('access_token') : null;
    let active = true;

    if (link || recovery) setActivation(true);
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event !== 'PASSWORD_RECOVERY' || !session) return;
      setActivation(true);
      setPasswordUserId(session.user.id);
      setIdentity(session.user);
      setChecking(false);
    });
    void (async () => {
      try {
        if (hashToken) {
          const { data } = await supabase.auth.getSession();
          if (active && data.session?.access_token === hashToken) setPasswordUserId(data.session.user.id);
        }
        const { data, error } = await supabase.auth.getUser();
        if (active) setIdentity(error ? null : data.user);
      } catch {
        if (active) setIdentity(null);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [recovery]);

  async function submitRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      setMessage(error
        ? error.status === 429 ? 'Espera unos minutos antes de pedir otro enlace.' : 'No se pudo enviar la solicitud. Intenta más tarde.'
        : 'Si existe una cuenta para este correo, recibirás un enlace. Revisa tu bandeja de entrada y la carpeta de spam.');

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
      const { data } = await supabase.auth.getUser();
      if (!passwordUserId || data.user?.id !== passwordUserId) {
        setMessage('La sesión de recuperación ya no está disponible. Solicita un nuevo enlace.');
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { setMessage('No se pudo guardar la contraseña. Solicita un nuevo enlace.'); return; }
      form.reset();
      window.history.replaceState(null, '', window.location.pathname);
      setActivation(false);
      setPasswordUserId(null);
      setMessage('Tu contraseña se guardó. Ya puedes volver al campus.');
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
      <Button variant="link" onClick={() => { setForgot(true); setMessage(''); }}>No recuerdo mi contraseña</Button>
      <Button asChild variant="link"><Link to="/">Volver a Fernando Zea</Link></Button>
  </>} />;

  return <main data-academy-mobile className="flex min-h-dvh items-center justify-center bg-background px-6 py-12 text-foreground">
    <div className="w-full max-w-md space-y-6">
      <LockKeyhole aria-hidden="true" className="size-8 text-primary" />
      <p className="text-sm text-muted-foreground">Academia de Oratoria Fernando Zea</p>
      <h1 data-campus-title className="font-display text-3xl font-semibold">{activation ? 'Crear contraseña' : forgot ? 'Recuperar contraseña' : 'Mi cuenta'}</h1>
      {activation ? identity && identity.id === passwordUserId ? <form method="post" onSubmit={savePassword} className="space-y-5">
        <div className="space-y-2"><Label htmlFor="new-password">Nueva contraseña</Label><Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={busy} /></div>
        <div className="space-y-2"><Label htmlFor="confirm-password">Confirmar contraseña</Label><Input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" minLength={8} required disabled={busy} /></div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Guardando…' : 'Guardar contraseña'}</Button>
      </form> : <div className="space-y-3">
        <p>El enlace no es válido o ha caducado.</p>
        <Button asChild variant="outline"><Link to="/reset-password" search={{ solicitar: true }}>Solicitar un nuevo enlace</Link></Button>
      </div> : forgot ? <form method="post" onSubmit={submitRecovery} className="space-y-5">
        <p className="text-sm text-muted-foreground">Escribe el correo con el que creaste tu cuenta. Abre el enlace que recibas para elegir una contraseña nueva.</p>
        <div className="space-y-2"><Label htmlFor="recovery-email">Correo electrónico</Label><Input id="recovery-email" name="email" type="email" autoComplete="email" required disabled={busy} /></div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? 'Enviando…' : 'Enviar enlace'}</Button>
      </form> : <>
        <p className="break-words text-muted-foreground">{identity?.email}</p>
        <p>{account.isPending ? 'Cargando perfil…' : account.data?.profile?.preferred_name || account.data?.profile?.full_name || 'No se pudo cargar tu perfil.'}</p>
        {!account.isPending && (
          <p className="text-sm text-muted-foreground">
            {account.data?.isAdmin === true
              ? 'Rol de la Academia de Oratoria: Administrador'
              : account.data?.isAdmin === false
                ? 'Esta cuenta no tiene el rol de administrador de la Academia de Oratoria.'
                : 'No se pudo verificar tu rol en la Academia de Oratoria.'}
          </p>
        )}
        {account.data?.isAdmin === true && (
          <Button asChild><Link to="/academia/admin">Abrir panel administrativo</Link></Button>
        )}
        <Button variant="outline" disabled={busy} onClick={() => void logout()}><LogOut aria-hidden="true" />Cerrar sesión</Button>
      </>}
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
      {(recovery || requestRecovery) && <Button asChild variant="link"><Link to="/academia/campus">Volver al acceso del campus</Link></Button>}
      {!recovery && !requestRecovery && (forgot || activation) && <Button variant="link" onClick={() => { setForgot(false); setActivation(false); setMessage(''); }}>Volver al acceso</Button>}
      <Button asChild variant="link"><Link to="/">Volver a Fernando Zea</Link></Button>
    </div>
  </main>;
}