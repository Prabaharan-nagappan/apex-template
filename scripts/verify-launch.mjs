#!/usr/bin/env node
/**
 * Launch-readiness verifier. Statically checks the repo against the spec's
 * checklist so you fail fast before deploying. Run: `npm run verify:launch`.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), 'utf8') : '');

const checks = [
  {
    name: 'Security headers + CSP configured',
    pass: () => read('src/lib/security.mjs').includes('Content-Security-Policy') || read('middleware.ts').includes('Content-Security-Policy'),
  },
  {
    name: 'HSTS enabled in production',
    pass: () => read('src/lib/security.mjs').includes('Strict-Transport-Security'),
  },
  {
    name: 'Modern image formats (AVIF/WebP)',
    pass: () => read('next.config.mjs').includes('avif') && read('next.config.mjs').includes('webp'),
  },
  {
    name: 'Immutable caching for fingerprinted assets',
    pass: () => read('next.config.mjs').includes('immutable'),
  },
  {
    name: 'JS bundle budget enforced (size-limit)',
    pass: () => read('package.json').includes('size-limit') && read('package.json').includes('400 KB'),
  },
  {
    name: 'Auto-generated sitemap + robots',
    pass: () => existsSync('src/app/sitemap.ts') && existsSync('src/app/robots.ts'),
  },
  {
    name: 'JSON-LD structured data present',
    pass: () => read('src/lib/seo.ts').includes('schema.org'),
  },
  {
    name: 'TypeScript strict mode (no any)',
    pass: () => read('tsconfig.json').includes('"strict": true') && read('eslint.config.mjs').includes('no-explicit-any'),
  },
  {
    name: 'Cache-invalidation webhook',
    pass: () => existsSync('src/app/api/revalidate/route.ts'),
  },
  {
    name: 'RUM web-vitals reporting',
    pass: () => existsSync('src/components/web-vitals.tsx'),
  },
  {
    name: 'CI performance/security gating',
    pass: () => read('.github/workflows/ci.yml').includes('lighthouse') && read('.github/workflows/ci.yml').includes('size'),
  },
  {
    name: 'Env validation (fail-fast)',
    pass: () => read('src/lib/env.ts').includes('safeParse'),
  },
];

let failed = 0;
for (const c of checks) {
  let ok = false;
  try {
    ok = c.pass();
  } catch {
    ok = false;
  }
  if (!ok) failed++;
  console.log(`${ok ? '\x1b[32m✅\x1b[0m' : '\x1b[31m❌\x1b[0m'} ${c.name}`);
}

console.log(`\n${checks.length - failed}/${checks.length} checks passed.`);
if (failed > 0) {
  console.error('\nLaunch checklist incomplete.');
  process.exit(1);
}
console.log('All launch checks passed. 🚀');
