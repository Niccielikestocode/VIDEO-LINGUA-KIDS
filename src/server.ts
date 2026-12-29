import handler from "@tanstack/react-start/server-entry";
import { renderErrorPage } from "./lib/error-page";
import { securityHeaders } from "./lib/headers";
export default {
  async fetch(...args: Parameters<typeof handler.fetch>) {
    try {
      const response = await handler.fetch(...args);
      if (response.status < 500) return response;
    } catch {
      // Never echo error bodies, lesson text or credentials to clients.
    }
    return new Response(renderErrorPage(), {
      status: 500,
      headers: {
        ...securityHeaders(crypto.randomUUID().replaceAll("-", ""), false),
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  },
};
