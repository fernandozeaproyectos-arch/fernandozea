import { Mail } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY } from "@/lib/contact";
import { Link } from "@tanstack/react-router";
import fzLogo from "@/assets/fz-logo.png.asset.json";


export function Footer() {
  return (
    <footer data-track-location="footer" className="border-t border-border bg-card/40 mt-24">
      <div className="container-px mx-auto max-w-7xl py-16">
        <h2 className="sr-only">
          Agencia de Relaciones Públicas, Marketing Digital e Inteligencia Artificial — Fernando Zea · Américas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 w-auto object-contain mb-3" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              Comunicación Integral · Relaciones Públicas · Marketing Digital & IA
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Américas · México · EUA · Latinoamérica
            </p>
          </div>
          <div>
            <h3 className="font-display text-base mb-3 text-foreground">Servicios</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Publicidad en Medios Propios</li>
              <li>Relaciones Públicas</li>
              <li>Manejo de Crisis</li>
              <li>Relaciones Corporativas</li>
              <li>Posicionamiento en Medios</li>
              <li>Desarrollo Web & SEO</li>
              <li>Inteligencia Artificial</li>
              <li>Automatización de Marketing</li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-base mb-3 text-foreground">Navegación</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/agencia" className="hover:text-gold">La Agencia</Link></li>
              <li><Link to="/servicios/comunicacion-pr" className="hover:text-gold">Comunicación & PR</Link></li>
              <li><Link to="/servicios/marketing-digital" className="hover:text-gold">Marketing Digital</Link></li>
              <li><Link to="/medios-propios" className="hover:text-gold">Medios Propios</Link></li>
              <li><Link to="/medios" className="hover:text-gold">Presencia en Medios</Link></li>
              <li><Link to="/insights" className="hover:text-gold">Insights</Link></li>
              <li><Link to="/ecosistema" className="hover:text-gold">Ecosistema Editorial</Link></li>
              <li><Link to="/alianzas" className="hover:text-gold">Alianzas</Link></li>
              <li><Link to="/contacto" className="hover:text-gold">Contacto</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-base mb-3 text-foreground">Contacto</h3>
            <a
              href="mailto:contacto@fernandozea.com"
              className="inline-flex items-center gap-2 text-sm text-foreground hover:text-gold break-all"
            >
              <Mail className="h-4 w-4 shrink-0" /> contacto@fernandozea.com
            </a>
            <a
              href={whatsappUrl("mi proyecto")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm text-foreground hover:text-gold"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" /> {WHATSAPP_DISPLAY}
            </a>
            <p className="text-xs text-muted-foreground mt-3">Atendemos en español e inglés</p>
            <p className="text-xs text-muted-foreground">Respuesta en 24 horas hábiles</p>
            <div className="mt-5">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Ecosistema</p>
              <ul className="space-y-1 text-sm">
                <li><a href="https://sinergiaempresarial.mx" target="_blank" rel="noopener noreferrer" className="hover:text-gold">sinergiaempresarial.mx</a></li>
                <li><a href="https://glamouryestilo.com" target="_blank" rel="noopener noreferrer" className="hover:text-gold">glamouryestilo.com</a></li>
                <li><a href="https://deldeporte.com" target="_blank" rel="noopener noreferrer" className="hover:text-gold">deldeporte.com</a></li>
                <li><a href="https://zonadeautos.com" target="_blank" rel="noopener noreferrer" className="hover:text-gold">zonadeautos.com</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="gold-divider my-10" />

        <div className="flex flex-col md:flex-row justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 FernandoZea.com · Comunicación Integral · Relaciones Públicas · Marketing Digital & IA · Todos los derechos reservados</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gold">Política de Privacidad</a>
            <a href="#" className="hover:text-gold">Aviso Legal</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
