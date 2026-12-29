export function securityHeaders(nonce: string, youtube: boolean) {
  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      "script-src 'self' 'nonce-" + nonce + "'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "frame-src " + (youtube ? "https://www.youtube-nocookie.com" : "'none'"),
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "media-src 'self' blob:",
    ].join("; "),
    "Cache-Control": "private, no-store",
    "Permissions-Policy": "microphone=(self), camera=(), geolocation=(), payment=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };
}
