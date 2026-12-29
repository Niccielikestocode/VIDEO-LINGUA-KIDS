import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";
const title = "VideoLingua Kids · Inglés con historias y videos";
const description =
  "Aprende inglés con historias ilustradas, videos, preguntas y práctica de escritura y voz.";
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "theme-color", content: "#f7f6ff" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/logo.svg", type: "image/svg+xml" },
      {
        rel: "preload",
        href: "/fonts/nunito.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => (
    <main className="wrap error">
      <h1>Esta lección no existe</h1>
      <a className="primary" href="/">
        Volver al inicio
      </a>
    </main>
  ),
  errorComponent: ({ reset }: ErrorComponentProps) => (
    <main className="wrap error">
      <h1>No pudimos abrir la lección</h1>
      <button className="primary" onClick={reset}>
        Intentar de nuevo
      </button>
      <a href="/">Volver al inicio</a>
    </main>
  ),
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
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
