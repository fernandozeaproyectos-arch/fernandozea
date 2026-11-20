import { Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";
import { OWNED_MEDIA } from "@/lib/owned-media";
import fzLogo from "@/assets/fz-logo.png.asset.json";

const EXPLORE = [
  { to: "/", label: "Inicio" },
  { to: "/servicios/comunicacion-pr", label: "Servicios" },
  { to: "/medios-propios", label: "Medios Propios" },
  { to: "/academia", label: "Academia" },
  { to: "/agencia", label: "Trayectoria" },
  { to: "/contacto", label: "Contacto" },
] as const;

const footerLink = "inline-flex min-h-11 items-center py-1 hover:text-gold lg:min-h-0";

export function Footer() {
  return (
    <footer data-track-location="footer" className="mt-12 border-t border-border bg-card/40">
      <div className="container-px mx-auto max-w-7xl py-10">
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" aria-label="Inicio de Fernando Zea" className="inline-flex">
              <img
                src={fzLogo.url}
                alt="Fernando Zea"
                width={962}
                height={900}
                loading="lazy"
                className="mb-3 h-12 w-auto object-contain"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Comunicación estratégica, relaciones de valor y medios propios.
            </p>
          </div>
          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="font-display text-base">
              Explorar
            </h2>
            <ul className="mt-1 text-sm text-muted-foreground">
              {EXPLORE.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={footerLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-media">
            <h2 id="footer-media" className="font-display text-base">
              Medios Propios
            </h2>
            <ul className="mt-1 text-sm text-muted-foreground">
              {OWNED_MEDIA.map(({ url, name }) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={footerLink}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-4">
            <nav aria-labelledby="footer-academy">
              <h2 id="footer-academy" className="font-display text-base">
                Academia
              </h2>
              <ul className="mt-1 text-sm text-muted-foreground">
                <li>
                  <Link to="/academia" className={footerLink}>
                    Academia Fernando Zea
                  </Link>
                </li>
                <li>
                  <Link to="/academia" hash="metodo" className={footerLink}>
                    Método Fernando Zea
                  </Link>
                </li>
                <li>
                  <Link to="/academia" hash="programa" className={footerLink}>
                    Programas de Formación
                  </Link>
                </li>
              </ul>
            </nav>
            <div>
              <h2 className="font-display text-base">Contacto</h2>
              <ul className="mt-1 text-sm text-muted-foreground">
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className={`${footerLink} gap-2 [overflow-wrap:anywhere]`}
                  >
                    <Mail aria-hidden="true" className="size-4 shrink-0" />
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl("mi proyecto")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${footerLink} gap-2`}
                  >
                    <WhatsAppIcon className="size-4 shrink-0" />
                    {WHATSAPP_DISPLAY}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="gold-divider my-6" />
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Fernando Zea. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
