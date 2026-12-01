import { createFileRoute } from '@tanstack/react-router';
import { AccountAccess } from './auth';

export const Route = createFileRoute('/reset-password')({
  validateSearch: (search): { solicitar?: boolean } => search.solicitar === true ? { solicitar: true } : {},
  head: () => ({ meta: [
    { title: 'Recuperar contraseña | Academia de Oratoria Fernando Zea' },
    { name: 'description', content: 'Recuperación segura de la contraseña de tu cuenta de Academia de Oratoria Fernando Zea.' },
    { property: 'og:title', content: 'Recuperar contraseña | Academia de Oratoria Fernando Zea' },
    { property: 'og:description', content: 'Restablece la contraseña de tu cuenta mediante un enlace seguro.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const { solicitar } = Route.useSearch();
  return <AccountAccess key={solicitar ? 'request' : 'recovery'} recovery={!solicitar} requestRecovery={solicitar === true} />;
}