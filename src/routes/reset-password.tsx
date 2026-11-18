import { createFileRoute } from '@tanstack/react-router';
import { AccountAccess } from './auth';

export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Recuperar contraseña | Academia Fernando Zea' },
    { name: 'description', content: 'Recuperación segura de la contraseña de tu cuenta de Academia Fernando Zea.' },
    { property: 'og:title', content: 'Recuperar contraseña | Academia Fernando Zea' },
    { property: 'og:description', content: 'Restablece la contraseña de tu cuenta mediante un enlace seguro.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  return <AccountAccess recovery />;
}