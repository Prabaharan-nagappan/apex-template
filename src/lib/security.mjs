/**
 * Security headers shared between next.config.mjs (static header injection)
 * and middleware (per-request CSP nonce). Kept framework-agnostic.
 */

/**
 * Build a Content-Security-Policy string. When a nonce is supplied (from
 * middleware) inline scripts/styles are allowed only with that nonce; this is
 * the pattern Next.js documents for App Router CSP.
 * @param {string} [nonce]
 */
export function buildCsp(nonce) {
  const scriptSrc = nonce
    ? `'self' 'nonce-${nonce}' 'strict-dynamic'`
    : `'self' 'unsafe-inline'`; // dev fallback only
  const directives = {
    'default-src': ["'self'"],
    'script-src': [scriptSrc],
    'style-src': ["'self'", "'unsafe-inline'"], // Tailwind injects styles
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", 'https:'],
    'frame-ancestors': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
    'upgrade-insecure-requests': [],
  };
  return Object.entries(directives)
    .map(([k, v]) => (v.length ? `${k} ${v.join(' ')}` : k))
    .join('; ');
}

/** Static security headers applied to every route via next.config headers(). */
export function buildSecurityHeaders() {
  const isProd = process.env.NODE_ENV === 'production';
  const headers = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    },
    { key: 'X-DNS-Prefetch-Control', value: 'on' },
  ];
  if (isProd) {
    headers.push({
      key: 'Strict-Transport-Security',
      value: 'max-age=63072000; includeSubDomains; preload',
    });
  }
  return headers;
}
