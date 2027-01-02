import { NextRequest, NextResponse } from "next/server";
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const home = createMiddleware({ ...routing, localeDetection: true });
// Visiting a shared link must not overwrite the language selected in the menu.
const fixedLocale = createMiddleware({ ...routing, localeCookie: false });

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/") {
    const response = home(request);
    response.headers.append("Vary", "Cookie, Accept-Language");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const unprefixed = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  const target = unprefixed === "/tierlist/style/all" ? "/"
    : unprefixed === "/vi/tierlist/style/all" ? "/vi"
    : unprefixed;
  if (target !== pathname) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    return NextResponse.redirect(url, 308);
  }
  return fixedLocale(request);
}

export const config = {
  matcher: [
    // Áp dụng middleware cho tất cả các đường dẫn, trừ:
    // - Các đường dẫn bắt đầu bằng /api, /trpc, /_next, /_vercel
    // - Các file tĩnh với phần mở rộng cụ thể (png, jpg, css, v.v.)
    '/((?!api|trpc|_next|_vercel|favicon.ico|robots.txt|ads.txt|riot.txt|sitemap.xml|manifest.json|.*\\.(?:png|jpg|jpeg|gif|webp|webm|svg|ico|css|js|woff|woff2|ttf|eot|mp3|mp4|pdf)).*)',
    // Rõ ràng bao gồm các đường dẫn động của patch-notes
    '/patch-notes/:path*',
  ],
};