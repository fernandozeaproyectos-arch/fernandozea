import { Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";
import { OWNED_MEDIA } from "@/lib/owned-media";
import fzLogo from "@/assets/fz-logo.png.asset.json";

const EXPLORE = [
  { to: "/", label: "Inicio" },
  { to: "/servicios/comunicacion-pr", label: "Servicios" },
  { to: "/agencia", label: "Trayectoria" },
] as const;

const ACADEMY = [
  { hash: "certamen-de-belleza", label: "Certamen de Belleza" },
  { hash: "negocios-y-liderazgo", label: "Negocios y Liderazgo" },
  { hash: "comunicacion-publica", label: "Comunicación Pública" },
  { hash: "desarrollo-personal", label: "Desarrollo Personal" },
  { hash: "entrenamiento-continuo", label: "Entrenamiento Continuo de Oratoria" },
] as const;

const footerLink = "inline-flex min-h-11 items-center py-1 hover:text-gold lg:min-h-0";

export function Footer() {
  return (
    <footer data-track-location="footer" className="mt-12 border-t border-border bg-card/40">
      <div className="container-px mx-auto max-w-7xl py-10">
        <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div>
            <Link to="/" aria-label="Inicio de Fernando Zea" className="inline-flex">
              <img
                src={fzLogo.url}
                alt="Fernando Zea"
                width={962}
                height={900}
                loading="lazy"
                className="h-12 w-auto object-contain"
              />
            </Link>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Comunicación estratégica, relaciones de valor y medios propios.
          </p>
        </div>
        <div className="grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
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
              <li>
                <Link to="/medios-propios" className={footerLink}>
                  Todos los medios
                </Link>
              </li>
              {OWNED_MEDIA.map(({ url, name }) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className={footerLink}>
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-academy">
            <h2 id="footer-academy" className="font-display text-base">
              <Link to="/academia" className="hover:text-gold">
                Academia de Oratoria
              </Link>
            </h2>
            <ul className="mt-1 text-sm text-muted-foreground">
              {ACADEMY.map(({ hash, label }) => (
                <li key={hash}>
                  <Link to="/academia" hash={hash} className={footerLink}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-contact">
            <h2 id="footer-contact" className="font-display text-base">
              Contacto
            </h2>
            <ul className="mt-1 text-sm text-muted-foreground">
              <li>
                <Link to="/contacto" className={footerLink}>
                  Página de contacto
                </Link>
              </li>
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
          </nav>
        </div>
        <div className="gold-divider my-6" />
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Fernando Zea. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
