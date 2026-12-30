const mapHost = "https://tiles.openfreemap.org";

/** Goes with `styleGuardScript`. A test keeps the two together. */
const styleGuardHash = "sha256-X+zrZv/IbzjZUnhsbWlsecLbwjndTpG0ZynXOif7V+k=";

/** The one script written straight into the page. Always the same, so a hash is enough to allow it. */
export const styleGuardScript = "0";

/** For every answer of our server. The host has to force HTTPS, and add `nosniff` to pictures and other files. */
const headersForAll: Readonly<Record<string, string>> = {
  // Pages say who is signed in, so nothing between us and the browser may keep a copy.
  "Cache-Control": "private, no-cache",
  // Browsers must not guess what a file is.
  "X-Content-Type-Options": "nosniff",
  // Other sites only learn our name, not which page someone was on.
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // We only ask where someone is.
  "Permissions-Policy": "geolocation=(self), camera=(), microphone=(), payment=()",
  // Nobody can put our pages inside theirs to trick people into tapping something.
  "X-Frame-Options": "DENY",
};

/** What a page may load and run. A new outside service has to be added here, or browsers block it. */
export function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' '${styleGuardHash}'`,
    // React writes sizes and positions straight on elements.
    "style-src 'self' 'unsafe-inline'",
    // `blob:` is for photos people just picked, and `data:` for the icons of the map.
    `img-src 'self' blob: data: ${mapHost}`,
    `connect-src 'self' ${mapHost}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function addSecurityHeaders(headers: Headers) {
  for (const [name, value] of Object.entries(headersForAll)) headers.set(name, value);
}
