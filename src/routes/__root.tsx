import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { ThemeProvider } from "@/components/theme-provider";
import { useSmoothScroll } from "@/components/labs/useSmoothScroll";

import appCss from "../styles.css?url";
import faviconUrl from "../assets/brand/favicon.png?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="font-mono-data text-xs text-muted-foreground mb-3">Error 404</div>
        <h1 className="font-display text-7xl font-medium">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          La dirección que buscás no existe o fue movida a otra sección.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:opacity-90"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "iTec Labs: servicios de ciencia de datos e IA aplicada" },
      {
        name: "description",
        content:
          "iTec Labs es el área de investigación, desarrollo e innovación de iTec Río Cuarto. Servicios de ciencia de datos e IA aplicada: Analítica & BI, Ingeniería de Datos, Analista Nocturno y Chat Privado con IA sobre tu base SQL/ERP, Machine Learning y Computer Vision para empresas, PyMEs e instituciones.",
      },
      { name: "author", content: "iTec Labs, iTec Río Cuarto" },
      { property: "og:title", content: "iTec Labs: ciencia de datos e IA aplicada" },
      {
        property: "og:description",
        content:
          "Transformamos datos operativos en tableros, modelos predictivos y asistentes de IA a medida para empresas y PyMEs.",
      },
      { property: "og:type", content: "website" },
      ...(import.meta.env.VITE_SITE_URL
        ? [{ property: "og:image", content: `${import.meta.env.VITE_SITE_URL}og.jpg` }]
        : []),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500;600;700&family=Source+Code+Pro:wght@400;500;600&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: faviconUrl },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="light">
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
  useSmoothScroll();
  return (
    <ThemeProvider>
      <Outlet />
    </ThemeProvider>
  );
}
