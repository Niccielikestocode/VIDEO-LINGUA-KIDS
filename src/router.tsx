import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { setResponseHeaders } from "@tanstack/react-start/server";
import { securityHeaders } from "./lib/headers";
import { routeTree } from "./routeTree.gen";

const getNonce = createIsomorphicFn()
  .server(() => {
    const nonce = crypto.randomUUID().replaceAll("-", "");
    if (import.meta.env.PROD)
      setResponseHeaders(
        new Headers(securityHeaders(nonce, import.meta.env["VITE_ENABLE_YOUTUBE"] === "true")),
      );
    return nonce;
  })
  .client(() => document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ?? "");

export const getRouter = () =>
  createRouter({
    routeTree,
    context: { queryClient: new QueryClient() },
    ssr: { nonce: getNonce() },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });
