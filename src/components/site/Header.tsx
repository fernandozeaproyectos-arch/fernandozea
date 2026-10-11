import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, Mail, ChevronDown } from "lucide-react";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";

type NavItem = {
  to: string;
  label: string;
  children?: { to: string; label: string; hash?: string; sub?: { to: string; hash: string; label: string }[] }[];
};

const NAV: NavItem[] = [
  { to: "/agencia", label: "La Agencia" },
  {
    to: "/servicios/comunicacion-pr",
    label: "Servicios",
    children: [
      { to: "/servicios/comunicacion-pr", label: "Comunicación y PR" },
      {
        to: "/servicios/marketing-digital",
        label: "Marketing Digital",
        sub: [
          { to: "/servicios/marketing-digital", hash: "web-seo", label: "Desarrollo Web y SEO" },
          { to: "/servicios/marketing-digital", hash: "publicidad-redes", label: "Publicidad y Redes Sociales" },
          { to: "/servicios/marketing-digital", hash: "ia-automatizacion", label: "IA y Automatización" },
          { to: "/servicios/marketing-digital", hash: "analitica-ecommerce", label: "Analítica y E-commerce" },
        ],
      },
    ],
  },
  { to: "/medios-propios", label: "Medios Propios" },
  { to: "/prensa", label: "Prensa y colaboraciones" },
  { to: "/insights", label: "Insights" },
  { to: "/ecosistema", label: "Ecosistema" },
  { to: "/alianzas", label: "Alianzas" },
  { to: "/contacto", label: "Contacto" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  return (
    <>
    <header data-track-location="header"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/95 backdrop-blur border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container-px mx-auto max-w-7xl flex items-center justify-between py-3 lg:py-4">
        <Link to="/" className="flex shrink-0 items-center leading-tight">
          <img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 md:h-14 lg:h-16 w-auto shrink-0 object-contain" />
        </Link>

        <nav className="hidden xl:flex items-center gap-4 2xl:gap-6 text-sm whitespace-nowrap">
          {NAV.map((n) =>
            n.children ? (
              <div key={n.label} className="relative group">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-gold transition-colors"
                >
                  {n.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                </button>
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition">
                  <div className="min-w-[240px] bg-background border border-border rounded-md shadow-elevated py-2">
                    {n.children.map((c) => (
                      <div key={c.label}>
                        <Link
                          to={c.to}
                          className="block px-4 py-2 text-sm text-muted-foreground hover:text-gold hover:bg-card transition-colors"
                          activeProps={{ className: "block px-4 py-2 text-sm text-gold bg-card" }}
                        >
                          {c.label}
                        </Link>
                        {c.sub && (
                          <div className="pb-2">
                            {c.sub.map((sc) => (
                              <Link
                                key={sc.hash}
                                to={sc.to}
                                hash={sc.hash}
                                className="block pl-8 pr-4 py-1.5 text-xs text-muted-foreground/80 hover:text-gold hover:bg-card transition-colors"
                              >
                                {sc.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={n.to}
                to={n.to}
                className={`text-muted-foreground hover:text-gold transition-colors ${
                  n.to === "/contacto" ? "hidden 2xl:inline" : ""
                }`}
                activeProps={{ className: "text-gold" }}
              >
                {n.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <a
            href={whatsappUrl("mi proyecto")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden 2xl:inline-flex items-center gap-2 border border-[#25D366]/50 text-[#25D366] px-3 py-2 rounded-sm text-sm font-medium hover:bg-[#25D366]/10 transition"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
          <Link
            to="/contacto"
            className="inline-flex items-center gap-2 bg-gradient-gold text-primary-foreground px-4 py-2 rounded-sm text-sm font-medium shadow-gold whitespace-nowrap hover:opacity-90 transition"
          >
            <Mail className="h-4 w-4" /> Contactar Ahora
          </Link>
        </div>


        <button
          onClick={() => setOpen(true)}
          className="xl:hidden text-foreground p-2"
          aria-label="Abrir menú"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

    </header>
    {open && (
      <div className="fixed inset-0 z-[60] bg-background overflow-y-auto">
        <div className="container-px mx-auto max-w-7xl py-6 flex items-center justify-between">
          <Link to="/" onClick={() => setOpen(false)}>
            <img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 w-auto shrink-0 object-contain" />
          </Link>

          <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="p-2">
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="container-px mx-auto max-w-7xl mt-8 flex flex-col gap-6 pb-12">
          {NAV.map((n) =>
            n.children ? (
              <div key={n.label} className="flex flex-col gap-3">
                <span className="font-display text-3xl text-foreground">{n.label}</span>
                <div className="flex flex-col gap-3 pl-4 border-l border-border">
                  {n.children.map((c) => (
                    <div key={c.label} className="flex flex-col gap-2">
                      <Link
                        to={c.to}
                        onClick={() => setOpen(false)}
                        className="text-lg text-muted-foreground hover:text-gold transition-colors"
                      >
                        {c.label}
                      </Link>
                      {c.sub && (
                        <div className="flex flex-col gap-2 pl-4">
                          {c.sub.map((sc) => (
                            <Link
                              key={sc.hash}
                              to={sc.to}
                              hash={sc.hash}
                              onClick={() => setOpen(false)}
                              className="text-sm text-muted-foreground/80 hover:text-gold transition-colors"
                            >
                              {sc.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="font-display text-3xl text-foreground hover:text-gold transition-colors"
              >
                {n.label}
              </Link>
            ),
          )}
          <div className="gold-divider my-4" />
          <a
            href={whatsappUrl("mi proyecto")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[#25D366] text-lg"
          >
            <WhatsAppIcon className="h-5 w-5" /> {WHATSAPP_DISPLAY}
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-2 text-gold text-lg"
          >
            <Mail className="h-5 w-5" /> {CONTACT_EMAIL}
          </a>
        </nav>
      </div>
    )}
    </>
  );
}
