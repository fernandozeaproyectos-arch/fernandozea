import * as Dialog from "@radix-ui/react-dialog";
import { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X, Mail, ChevronDown, UserRound, LogIn } from "lucide-react";
import { AccountContext } from "@/lib/account-context";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";

type NavItem = {
  to: string;
  label: string;
  children?: { to: string; label: string; sub?: { to: string; hash: string; label: string }[] }[];
};

const NAV: NavItem[] = [
  {
    to: "/servicios/comunicacion-pr",
    label: "Servicios",
    children: [
      { to: "/servicios/comunicacion-pr", label: "Comunicación y Relaciones Públicas" },
      { to: "/medios", label: "Posicionamiento en Medios" },
      {
        to: "/servicios/marketing-digital",
        label: "Marketing Digital, Web e IA",
        sub: [
          { to: "/servicios/marketing-digital", hash: "web-seo", label: "Desarrollo Web y SEO" },
          {
            to: "/servicios/marketing-digital",
            hash: "publicidad-redes",
            label: "Publicidad y Redes Sociales",
          },
          {
            to: "/servicios/marketing-digital",
            hash: "ia-automatizacion",
            label: "IA y Automatización",
          },
          {
            to: "/servicios/marketing-digital",
            hash: "analitica-ecommerce",
            label: "Analítica y E-commerce",
          },
        ],
      },
      { to: "/alianzas", label: "Alianzas Estratégicas" },
    ],
  },
  { to: "/medios-propios", label: "Medios Propios" },
  {
    to: "/agencia",
    label: "Sobre Mí",
    children: [
      { to: "/agencia", label: "Trayectoria Profesional" },
      { to: "/prensa", label: "Presencia en Medios" },
      { to: "/insights", label: "Insights" },
    ],
  },
  { to: "/academia", label: "Academia de Oratoria" },
];

export function Header() {
  const { signedIn } = useContext(AccountContext);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const closeMenu = () => {
    setOpen(false);
    setExpanded(null);
    setMarketingOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? setOpen(true) : closeMenu())}>
      <header
        data-track-location="header"
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled || pathname !== "/" ? "bg-background/95 backdrop-blur border-b border-border" : "bg-transparent"}`}
      >
        <div className="container-px mx-auto max-w-7xl flex items-center justify-between gap-4 py-3 lg:py-4">
          <Link
            to="/"
            aria-label="Inicio de Fernando Zea"
            className="flex shrink-0 items-center leading-tight"
          >
            <img
              src={fzLogo.url}
              alt="Fernando Zea"
              width={962}
              height={900}
              className="h-12 md:h-14 lg:h-16 w-auto shrink-0 object-contain"
            />
          </Link>
          <nav
            aria-label="Navegación principal"
            className="hidden xl:flex items-center gap-4 2xl:gap-6 text-sm whitespace-nowrap"
          >
            {NAV.map((n) =>
              n.children ? (
                <DropdownMenu key={n.label}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="px-0 text-muted-foreground hover:text-gold hover:bg-transparent data-[state=open]:text-gold"
                    >
                      {n.label}
                      <ChevronDown className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    sideOffset={12}
                    className="min-w-60 bg-background border-border shadow-elevated"
                  >
                    {n.children?.map((c) => (
                      <div key={c.label}>
                        <DropdownMenuItem
                          asChild
                          className="py-3 text-muted-foreground focus:text-gold"
                        >
                          <Link to={c.to} activeProps={{ className: "text-foreground" }}>
                            {c.label}
                          </Link>
                        </DropdownMenuItem>
                        {c.sub && (
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="py-3 text-muted-foreground focus:text-gold">
                              Áreas de Marketing Digital
                            </DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                              <DropdownMenuSubContent className="bg-background border-border shadow-elevated">
                                {c.sub.map((sc) => (
                                  <DropdownMenuItem
                                    key={sc.hash}
                                    asChild
                                    className="py-3 text-muted-foreground focus:text-gold"
                                  >
                                    <Link to={sc.to} hash={sc.hash}>
                                      {sc.label}
                                    </Link>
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
                <Link
                  key={n.to}
                  to={n.to}
                  className={`${n.to === "/academia" ? "font-medium text-gold" : n.to === "/medios-propios" ? "text-foreground" : "text-muted-foreground"} hover:text-gold transition-colors`}
                  activeProps={{ className: "text-foreground" }}
                >
                  {n.label}
                </Link>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              className="min-h-10 gap-1.5 rounded-sm border-gold/60 px-3 text-foreground hover:border-gold hover:text-gold"
            >
              <Link to="/academia/campus" search={{}}>
                <LogIn aria-hidden="true" className="size-4" />
                <span className="sm:hidden">Campus</span>
                <span className="hidden sm:inline">Entrar al campus</span>
              </Link>
            </Button>
            {signedIn && (
              <Button asChild variant="ghost" size="icon" title="Mi cuenta" aria-label="Mi cuenta">
                <Link to="/auth">
                  <UserRound aria-hidden="true" />
                </Link>
              </Button>
            )}
            <Button
              asChild
              className="hidden lg:inline-flex bg-gradient-gold text-primary-foreground rounded-sm shadow-gold hover:opacity-90"
            >
              <Link to="/contacto">
                <Mail className="h-4 w-4" />
                Contacto
              </Link>
            </Button>
            <Dialog.Trigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="xl:hidden size-11 text-foreground"
                aria-label="Abrir menú"
              >
                <Menu aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
          </div>
        </div>
      </header>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[59] bg-background" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[60] bg-background overflow-y-auto overscroll-contain"
          data-track-location="header"
        >
          <Dialog.Title className="sr-only">Menú principal</Dialog.Title>
          <div className="container-px mx-auto max-w-7xl py-6 flex items-center justify-between">
            <Link to="/" onClick={closeMenu}>
              <img
                src={fzLogo.url}
                alt="Fernando Zea"
                width={962}
                height={900}
                className="h-12 w-auto shrink-0 object-contain"
              />
            </Link>
            <Dialog.Close asChild>
              <Button
                autoFocus
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label="Cerrar menú"
              >
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <nav
            aria-label="Navegación móvil"
            className="container-px mx-auto max-w-7xl mt-4 flex flex-col gap-2 pb-12"
          >
            <Button asChild className="mb-4 min-h-12 justify-center text-base">
              <Link to="/academia/campus" search={{}} onClick={closeMenu}>
                <LogIn aria-hidden="true" />
                Entrar al campus
              </Link>
            </Button>
            {NAV.map((n) =>
              n.children ? (
                <div key={n.label} className="border-b border-border">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setExpanded(expanded === n.label ? null : n.label);
                      setMarketingOpen(false);
                    }}
                    aria-expanded={expanded === n.label}
                    aria-controls={`mobile-${n.label === "Servicios" ? "services" : "about"}`}
                    className="h-14 w-full justify-between px-0 font-display text-2xl text-foreground hover:text-gold hover:bg-transparent"
                  >
                    {n.label}
                    <ChevronDown
                      className={`transition-transform ${expanded === n.label ? "rotate-180" : ""}`}
                    />
                  </Button>
                  {expanded === n.label && (
                    <div
                      id={`mobile-${n.label === "Servicios" ? "services" : "about"}`}
                      className="flex flex-col pl-4 pb-3 border-l border-border"
                    >
                      {n.children.map((c) => (
                        <div key={c.label}>
                          <Link
                            to={c.to}
                            onClick={closeMenu}
                            className="flex min-h-11 items-center py-2 text-base text-muted-foreground hover:text-gold"
                          >
                            {c.label}
                          </Link>
                          {c.sub && (
                            <>
                              <Button
                                variant="ghost"
                                onClick={() => setMarketingOpen(!marketingOpen)}
                                aria-expanded={marketingOpen}
                                aria-controls="mobile-marketing-areas"
                                className="h-auto min-h-11 w-full justify-between whitespace-normal px-0 text-left text-muted-foreground hover:text-gold hover:bg-transparent"
                              >
                                Áreas de Marketing Digital
                                <ChevronDown
                                  className={`shrink-0 transition-transform ${marketingOpen ? "rotate-180" : ""}`}
                                />
                              </Button>
                              {marketingOpen && (
                                <div id="mobile-marketing-areas" className="flex flex-col pl-4">
                                  {c.sub.map((sc) => (
                                    <Link
                                      key={sc.hash}
                                      to={sc.to}
                                      hash={sc.hash}
                                      onClick={closeMenu}
                                      className="flex min-h-11 items-center py-2 text-sm text-muted-foreground hover:text-gold"
                                    >
                                      {sc.label}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={closeMenu}
                  className="flex min-h-14 items-center border-b border-border font-display text-2xl text-foreground hover:text-gold"
                >
                  {n.label}
                </Link>
              ),
            )}
            <Button
              asChild
              className="mt-6 self-start min-h-11 bg-gradient-gold text-primary-foreground shadow-gold hover:opacity-90"
            >
              <Link to="/contacto" onClick={closeMenu}>
                <Mail aria-hidden="true" />
                Contacto
              </Link>
            </Button>
            <a
              href={whatsappUrl("mi proyecto")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-foreground min-h-11 mt-4"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {WHATSAPP_DISPLAY}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 text-foreground min-h-11 break-all"
            >
              <Mail className="h-5 w-5 shrink-0" />
              {CONTACT_EMAIL}
            </a>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
