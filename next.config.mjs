import bundleAnalyzer from '@next/bundle-analyzer';
import { buildSecurityHeaders } from './src/lib/security.mjs';

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' });

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Compress responses at the edge/runtime layer.
  compress: true,
  // Produce a standalone server output so the Docker image stays tiny.
  output: 'standalone',
  experimental: {
    // Stream Server Components and keep the client runtime lean.
    optimizePackageImports: ['clsx', 'tailwind-merge'],
  },
  images: {
    // Modern formats first; the optimizer falls back automatically.
    formats: ['image/avif', 'image/webp'],
    // Tune these to the layout breakpoints you actually use.
    deviceSizes: [360, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: [
      // Lock this down to your real asset hosts / CMS CDN.
      { protocol: 'https', hostname: 'cdn.sanity.io' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  async headers() {
    // Security headers (CSP, HSTS, etc.) are applied globally.
    // Per-route Cache-Control is set at the route/handler level.
    return [
      {
        source: '/:path*',
        headers: buildSecurityHeaders(),
      },
      {
        // Fingerprinted static assets are immutable -> cache forever in the browser.
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
