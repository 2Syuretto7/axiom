import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, cookieOptions, issueToken, needsRenewal, readToken } from "@/lib/auth/token";

// Every page of Axiom needs sign-in. Only the sign-in page, the health check and the
// files a browser fetches before sign-in (icons, manifest, built scripts and styles) are open.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await readToken(request.cookies.get(COOKIE)?.value);

  if (pathname === "/signin") {
    if (session && request.method === "GET") return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (!session) {
    const url = new URL("/signin", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    if (request.method !== "GET" && request.method !== "HEAD") return new NextResponse(null, { status: 401 });
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  if (needsRenewal(session)) {
    try {
      response.cookies.set(COOKIE, await issueToken(), cookieOptions);
    } catch {
      // The current cookie is still good; renew it on a later visit.
    }
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|api/health|favicon.ico|icon.svg|icon-192.png|icon-512.png|apple-icon.png|manifest.webmanifest|robots.txt).*)",
  ],
};
