import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: [
    // Áp dụng middleware cho tất cả các đường dẫn, trừ:
    // - Các đường dẫn bắt đầu bằng /api, /trpc, /_next, /_vercel
    // - Các file tĩnh với phần mở rộng cụ thể (png, jpg, css, v.v.)
    '/((?!api|trpc|_next|_vercel|_redirects|favicon.ico|robots.txt|ads.txt|riot.txt|sitemap.xml|manifest.json|.*\\.(?:png|jpg|jpeg|gif|webp|webm|svg|ico|css|js|woff|woff2|ttf|eot|mp3|mp4|pdf)).*)',
    // Rõ ràng bao gồm các đường dẫn động của patch-notes
    '/patch-notes/:path*',
  ],
};