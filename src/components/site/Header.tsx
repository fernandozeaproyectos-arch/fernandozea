import { useEffect, useState } from "react";
import { Menu, X, Mail } from "lucide-react";
import fzLogo from "@/assets/fz-logo.png.asset.json";

const NAV = [
  { href: "#inicio", label: "Inicio" },
  { href: "#la-agencia", label: "La Agencia" },
  { href: "#comunicacion-pr", label: "Comunicación & PR" },
  { href: "#marketing-tecnologia", label: "Marketing & Tecnología" },
  { href: "#medios", label: "Medios" },
  { href: "#ecosistema", label: "Ecosistema" },
  { href: "#alianzas", label: "Alianzas" },
  { href: "#contacto", label: "Contacto" },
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

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/95 backdrop-blur border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container-px mx-auto max-w-7xl flex items-center justify-between py-4">
        <a href="#inicio" className="flex items-center gap-3 leading-tight">
          <img src={fzLogo.url} alt="Fernando Zea" className="h-11 w-auto" />
          <span className="hidden md:flex flex-col">
            <span className="font-display text-base text-foreground">Fernando Zea</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              Comunicación · PR · Marketing Digital
            </span>
          </span>
        </a>

        <nav className="hidden xl:flex items-center gap-7 text-sm">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-muted-foreground hover:text-gold transition-colors">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href="mailto:contacto@fernandozea.com"
            className="inline-flex items-center gap-2 bg-gradient-gold text-primary-foreground px-5 py-2.5 rounded-sm text-sm font-medium shadow-gold hover:opacity-90 transition"
          >
            <Mail className="h-4 w-4" /> Contactar Ahora
          </a>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="lg:hidden text-foreground p-2"
          aria-label="Abrir menú"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-background/98 backdrop-blur-lg">
          <div className="container-px mx-auto max-w-7xl py-6 flex items-center justify-between">
            <img src={fzLogo.url} alt="Fernando Zea" className="h-10 w-auto" />
            <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="p-2">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="container-px mx-auto max-w-7xl mt-8 flex flex-col gap-6">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="font-display text-3xl text-foreground hover:text-gold transition-colors"
              >
                {n.label}
              </a>
            ))}
            <div className="gold-divider my-4" />
            <a
              href="mailto:contacto@fernandozea.com"
              className="inline-flex items-center gap-2 text-gold text-lg"
            >
              <Mail className="h-5 w-5" /> contacto@fernandozea.com
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
