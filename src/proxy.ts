import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/**
 * Public marketing pages need no Supabase session, so they skip the auth
 * check and load faster. Everything else (Hub, login, portal, API) still
 * goes through updateSession exactly as before.
 */
const PUBLIC_PAGES = new Set([
  "/",
  "/about",
  "/contact",
  "/development",
  "/ai-development",
  "/marketing",
  "/it-services",
  "/work",
  "/privacy",
  "/terms",
  "/thank-you",
  "/sitemap.xml",
  "/robots.txt",
  "/manifest.webmanifest",
]);

function isPublicPage(pathname: string) {
  return PUBLIC_PAGES.has(pathname) || pathname.startsWith("/work/");
}

export async function proxy(request: NextRequest) {
  if (isPublicPage(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, images, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
