import { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X, Mail, ChevronDown, UserRound, LogIn } from "lucide-react";
import { AccountContext } from '@/lib/account-context';
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal } from "@/components/ui/dropdown-menu";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";

type NavItem = {
  to: string;
  label: string;
  children?: { to: string; label: string; sub?: { to: string; hash: string; label: string }[] }[];
};

const NAV: NavItem[] = [
  {
    to: "/agencia", label: "La Agencia",
    children: [
      { to: "/agencia", label: "Sobre la agencia" },
      { to: "/ecosistema", label: "Ecosistema" },
      { to: "/alianzas", label: "Alianzas" },
    ],
  },
  {
    to: "/servicios/comunicacion-pr", label: "Servicios",
    children: [
      { to: "/servicios/comunicacion-pr", label: "Comunicación y PR" },
      {
        to: "/servicios/marketing-digital", label: "Marketing Digital",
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
  { to: "/prensa", label: "Prensa" },
  { to: "/insights", label: "Insights" },
  {
    to: "/academia", label: "Academia",
    children: [
      { to: "/academia", label: "La academia" },
      { to: "/academia/habla-con-impacto", label: "Curso Habla con Impacto" },
      { to: "/academia/certamen-de-belleza", label: "Curso Certamen de Belleza" },
      { to: "/academia/campus", label: "Campus" },
    ],
  },
];

export function Header() {
  const { signedIn } = useContext(AccountContext);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const closeMenu = () => { setOpen(false); setExpanded(null); setMarketingOpen(false); };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setExpanded(null); setMarketingOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header data-track-location="header" className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled || pathname !== "/" ? "bg-background/95 backdrop-blur border-b border-border" : "bg-transparent"}`}>
        <div className="container-px mx-auto max-w-7xl flex items-center justify-between gap-4 py-3 lg:py-4">
          <Link to="/" className="flex shrink-0 items-center leading-tight">
            <img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 md:h-14 lg:h-16 w-auto shrink-0 object-contain" />
          </Link>
          <nav aria-label="Navegación principal" className="hidden xl:flex items-center gap-4 2xl:gap-6 text-sm whitespace-nowrap">
            {NAV.map((n) => n.children ? (
              <DropdownMenu key={n.label}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="px-0 text-muted-foreground hover:text-gold hover:bg-transparent data-[state=open]:text-gold">
                    {n.label}<ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" sideOffset={12} className="min-w-60 bg-background border-border shadow-elevated">
                  {n.children?.map((c) => (
                    <div key={c.label}>
                      <DropdownMenuItem asChild className="py-3 text-muted-foreground focus:text-gold">
                        <Link to={c.to} activeProps={{ className: "text-foreground" }}>{c.label}</Link>
                      </DropdownMenuItem>
                      {c.sub && (
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger className="py-3 text-muted-foreground focus:text-gold">Áreas de Marketing Digital</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="bg-background border-border shadow-elevated">
                              {c.sub.map((sc) => (
                                <DropdownMenuItem key={sc.hash} asChild className="py-3 text-muted-foreground focus:text-gold">
                                  <Link to={sc.to} hash={sc.hash}>{sc.label}</Link>
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>
                      )}
                    </div>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link key={n.to} to={n.to} className={`${n.to === "/medios-propios" ? "text-foreground" : "text-muted-foreground"} hover:text-gold transition-colors`} activeProps={{ className: "text-foreground" }}>{n.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" title={signedIn ? 'Mi cuenta' : 'Ingresar'} aria-label={signedIn ? 'Mi cuenta' : 'Ingresar'}>
              <Link to="/auth">{signedIn ? <UserRound aria-hidden="true" /> : <LogIn aria-hidden="true" />}</Link>
            </Button>
            <Button asChild className="hidden lg:inline-flex bg-gradient-gold text-primary-foreground rounded-sm shadow-gold hover:opacity-90">
              <Link to="/contacto"><Mail className="h-4 w-4" />Contactar Ahora</Link>
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setOpen(true)} className="xl:hidden text-foreground" aria-label="Abrir menú" aria-expanded={open} aria-controls="mobile-navigation">
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </header>
      {open && (
        <div id="mobile-navigation" className="fixed inset-0 z-[60] bg-background overflow-y-auto" data-track-location="header">
          <div className="container-px mx-auto max-w-7xl py-6 flex items-center justify-between">
            <Link to="/" onClick={closeMenu}><img src={fzLogo.url} alt="Fernando Zea" width={962} height={900} className="h-12 w-auto shrink-0 object-contain" /></Link>
            <Button autoFocus variant="ghost" size="icon" onClick={closeMenu} aria-label="Cerrar menú"><X className="h-6 w-6" /></Button>
          </div>
          <nav aria-label="Navegación móvil" className="container-px mx-auto max-w-7xl mt-4 flex flex-col gap-2 pb-12">
            {NAV.map((n) => n.children ? (
              <div key={n.label} className="border-b border-border">
                <Button variant="ghost" onClick={() => setExpanded(expanded === n.label ? null : n.label)} aria-expanded={expanded === n.label} aria-controls={`mobile-${n.label === "Servicios" ? "services" : "agency"}`} className="h-14 w-full justify-between px-0 font-display text-2xl text-foreground hover:text-gold hover:bg-transparent">
                  {n.label}<ChevronDown className={`transition-transform ${expanded === n.label ? "rotate-180" : ""}`} />
                </Button>
                {expanded === n.label && (
                  <div id={`mobile-${n.label === "Servicios" ? "services" : "agency"}`} className="flex flex-col pl-4 pb-3 border-l border-border">
                    {n.children.map((c) => (
                      <div key={c.label}>
                        <Link to={c.to} onClick={closeMenu} className="block py-3 text-lg text-muted-foreground hover:text-gold">{c.label}</Link>
                        {c.sub && (
                          <>
                            <Button variant="ghost" onClick={() => setMarketingOpen(!marketingOpen)} aria-expanded={marketingOpen} aria-controls="mobile-marketing-areas" className="h-auto min-h-11 w-full justify-between whitespace-normal px-0 text-left text-muted-foreground hover:text-gold hover:bg-transparent">
                              Áreas de Marketing Digital<ChevronDown className={`shrink-0 transition-transform ${marketingOpen ? "rotate-180" : ""}`} />
                            </Button>
                            {marketingOpen && <div id="mobile-marketing-areas" className="flex flex-col pl-4">{c.sub.map((sc) => <Link key={sc.hash} to={sc.to} hash={sc.hash} onClick={closeMenu} className="py-3 text-sm text-muted-foreground hover:text-gold">{sc.label}</Link>)}</div>}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={n.to} to={n.to} onClick={closeMenu} className={`flex min-h-14 items-center border-b border-border font-display text-2xl ${n.to === "/medios-propios" ? "text-foreground" : "text-foreground"} hover:text-gold`}>{n.label}</Link>
            ))}
            <Button asChild className="mt-6 self-start bg-gradient-gold text-primary-foreground shadow-gold hover:opacity-90"><Link to="/contacto" onClick={closeMenu}><Mail />Contactar Ahora</Link></Button>
            <a href={whatsappUrl("mi proyecto")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-foreground min-h-11 mt-4"><WhatsAppIcon className="h-5 w-5" />{WHATSAPP_DISPLAY}</a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 text-foreground min-h-11 break-all"><Mail className="h-5 w-5 shrink-0" />{CONTACT_EMAIL}</a>
          </nav>
        </div>
      )}
    </>
  );
}
