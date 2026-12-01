/**
 * The session cookie's name, shared by the proxy (which only checks that the
 * cookie is present) and the session layer (which checks it properly).
 *
 * On Vercel the cookie uses the __Host- prefix, which browsers only accept
 * when it is Secure, has Path=/ and no Domain, so no other host can set or
 * read it. Local and CI builds over plain HTTP use a plain name.
 */
export const SECURE_COOKIES = process.env.VERCEL === "1";
export const SESSION_COOKIE = SECURE_COOKIES ? "__Host-axiom-session" : "axiom-session";

/** Paths anyone may open: signing in, first-time setup and the health check. */
export const PUBLIC_PATHS = ["/sign-in", "/setup", "/api/health"];

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Only same-site paths may be used as a post-sign-in destination. */
export function safeNextPath(next: unknown): string {
  if (
    typeof next !== "string" ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  ) {
    return "/";
  }
  if (isPublicPath(next.split("?")[0])) return "/";
  return next;
}
