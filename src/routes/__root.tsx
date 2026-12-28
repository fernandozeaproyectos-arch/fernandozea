import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Analytics } from "@/components/site/Analytics";
import { supabase } from "@/integrations/supabase/client";
import { AccountContext } from "@/lib/account-context";
import { passwordLinkType } from "@/lib/account-rules";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title:
          "Fernando Zea | Relaciones Públicas, Comunicación Integral, Marketing Digital e IA · Américas",
      },
      {
        name: "description",
        content:
          "Agencia de relaciones públicas, comunicación integral, marketing digital avanzado e inteligencia artificial con cobertura en México, EUA y América Latina.",
      },
      { name: "author", content: "Fernando Zea" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Fernando Zea" },
      { property: "og:image", content: "https://fernandozea.com/og-site.jpg" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1600" },
      { property: "og:image:height", content: "854" },
      { name: "twitter:image", content: "https://fernandozea.com/og-site.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        property: "og:title",
        content:
          "Fernando Zea | Relaciones Públicas, Comunicación Integral, Marketing Digital e IA · Américas",
      },
      {
        name: "twitter:title",
        content:
          "Fernando Zea | Relaciones Públicas, Comunicación Integral, Marketing Digital e IA · Américas",
      },
      {
        property: "og:description",
        content:
          "Agencia de relaciones públicas, comunicación integral, marketing digital avanzado e inteligencia artificial con cobertura en México, EUA y América Latina.",
      },
      {
        name: "twitter:description",
        content:
          "Agencia de relaciones públicas, comunicación integral, marketing digital avanzado e inteligencia artificial con cobertura en México, EUA y América Latina.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png?v=20261011-black" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=20261011" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (
      passwordLinkType(window.location.hash) &&
      window.location.pathname !== "/auth" &&
      window.location.pathname !== "/reset-password"
    ) {
      window.location.replace(`/auth${window.location.hash}`);
      return;
    }
    void supabase.auth
      .getUser()
      .then(({ data }) => setSignedIn(!!data.user))
      .catch(() => setSignedIn(false));
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setSignedIn(event !== "SIGNED_OUT");
      void router.invalidate();
      if (event === "SIGNED_OUT") queryClient.clear();
      else void queryClient.invalidateQueries();
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <AccountContext.Provider value={{ signedIn }}>
        <Analytics />
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </AccountContext.Provider>
    </QueryClientProvider>
  );
}
