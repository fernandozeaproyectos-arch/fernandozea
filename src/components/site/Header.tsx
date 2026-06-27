import { useEffect, useState } from "react";
import { Menu, X, Mail, ChevronDown } from "lucide-react";
import fzLogo from "@/assets/fz-logo.png.asset.json";

type NavItem = {
  href: string;
  label: string;
  children?: { href: string; label: string }[];
};

const NAV: NavItem[] = [
  { href: "#la-agencia", label: "La Agencia" },
  {
    href: "#servicios",
    label: "Servicios",
    children: [
      { href: "#comunicacion-pr", label: "Comunicación y PR" },
      { href: "#marketing-tecnologia", label: "Marketing Digital" },
    ],
  },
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
                  <div className="min-w-[220px] bg-background border border-border rounded-md shadow-elevated py-2">
                    {n.children.map((c) => (
                      <a
                        key={c.href}
                        href={c.href}
                        className="block px-4 py-2 text-sm text-muted-foreground hover:text-gold hover:bg-card transition-colors"
                      >
                        {c.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a
                key={n.href}
                href={n.href}
                className="text-muted-foreground hover:text-gold transition-colors"
              >
                {n.label}
              </a>
            ),
          )}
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
        <div className="fixed inset-0 z-[60] bg-background overflow-y-auto">
          <div className="container-px mx-auto max-w-7xl py-6 flex items-center justify-between">
            <img src={fzLogo.url} alt="Fernando Zea" className="h-10 w-auto" />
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
                      <a
                        key={c.href}
                        href={c.href}
                        onClick={() => setOpen(false)}
                        className="text-lg text-muted-foreground hover:text-gold transition-colors"
                      >
                        {c.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="font-display text-3xl text-foreground hover:text-gold transition-colors"
                >
                  {n.label}
                </a>
              ),
            )}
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
