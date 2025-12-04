// ...existing code...
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";



export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // minimal early-allow for Next internals and assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/robots.txt") ||
    pathname.startsWith("/manifest.json")
  ) {
    return NextResponse.next();
  }

  if (/\.[a-zA-Z0-9]+$/.test(pathname)) {
    return NextResponse.next();
  }
console.log('step2');
  const PUBLIC_PATHS = ["/auth", "/login", "/signup", "/about", "/public"];
  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }
console.log('step3');
console.log('req:', req);
const token = req.cookies.get("access_token")?.value;
  if (!token) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    const res = NextResponse.redirect(loginUrl);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
// ...existing code...
