import { NextResponse, type NextRequest } from 'next/server';
import { buildCsp } from '@/lib/security';

/**
 * Edge middleware runs before every matched request, globally, with sub-ms
 * overhead. Demonstrates four edge concerns from the spec:
 *   1. Per-request CSP nonce (strict, no 'unsafe-inline' for scripts in prod)
 *   2. Authentication gate for protected routes
 *   3. Geolocation-aware behaviour
 *   4. A/B test bucketing via a stable cookie
 */
export function middleware(req: NextRequest) {
  // 1. CSP nonce — unique per request, passed to the app via a header so the
  //    inline theme script can carry it.
  const nonce = crypto.randomUUID().replace(/-/g, '');
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);

  // 2. Auth gate (example). Replace the cookie check with your Auth.js session.
  const isProtected = req.nextUrl.pathname.startsWith('/account');
  const hasSession = req.cookies.has('authjs.session-token');
  if (isProtected && !hasSession) {
    const login = new URL('/login', req.url);
    login.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(login);
  }

  const res = NextResponse.next({ request: { headers: requestHeaders } });

  // 3. Geolocation — `req.geo` is populated at the edge (Vercel/Cloudflare).
  const country = req.headers.get('x-vercel-ip-country') ?? 'US';
  res.headers.set('x-geo-country', country);

  // 4. A/B test bucketing — sticky 50/50 split via a first-party cookie.
  let bucket = req.cookies.get('ab')?.value;
  if (bucket !== 'a' && bucket !== 'b') {
    bucket = Math.random() < 0.5 ? 'a' : 'b';
    res.cookies.set('ab', bucket, {
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  res.headers.set('x-ab-bucket', bucket);

  // Apply the strict, nonce-based CSP in production.
  if (process.env.NODE_ENV === 'production') {
    res.headers.set('Content-Security-Policy', buildCsp(nonce));
  }
  return res;
}

export const config = {
  // Skip static assets and image optimizer for performance.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml).*)'],
};
