import { NextRequest, NextResponse } from "next/server";

const subdomainRoutes: Record<string, string> = {
  "2048": "/games/2048",
  sudoku: "/games/sudoku",
  word: "/games/word",
  puzzle: "/games/puzzle"
};

export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const host = request.headers.get("host")?.split(":")[0].toLowerCase() ?? "";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "yo-yo-666.com";

  if (host.endsWith(`.${rootDomain}`)) {
    const subdomain = host.slice(0, -rootDomain.length - 1);
    const route = subdomainRoutes[subdomain];

    if (route && url.pathname === "/") {
      const rewriteUrl = url.clone();
      rewriteUrl.pathname = route;
      return NextResponse.rewrite(rewriteUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"]
};
