import 'server-only';

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  publishedTime: string; // ISO 8601
  readingMinutes: number;
  body: string[];
  cluster: 'performance' | 'security' | 'architecture';
}

/**
 * Stand-in content source. In a real app this is your headless CMS
 * (Sanity/Contentful) — swap the two functions below for CMS queries and the
 * rest of the app (SSG, ISR, sitemap, JSON-LD) keeps working unchanged.
 */
const POSTS: Post[] = [
  {
    slug: 'server-first-rendering',
    title: 'Why Server-First Rendering Wins in 2026',
    excerpt:
      'React Server Components ship HTML, not JavaScript. Here is how selective hydration keeps pages fast and indexable.',
    author: 'Apex Team',
    publishedTime: '2026-01-12T09:00:00.000Z',
    readingMinutes: 7,
    cluster: 'architecture',
    body: [
      'The default rendering primitive should be the server. Components that do not need interactivity never ship JavaScript to the browser, which collapses bundle size and Time to Interactive.',
      'Only genuine islands — forms, the theme toggle, dashboards — become Client Components. Everything else streams as HTML.',
    ],
  },
  {
    slug: 'multi-layer-caching',
    title: 'A Practical Multi-Layer Caching Strategy',
    excerpt:
      'Browser, CDN, application, and database caches each solve a different problem. Use all four, deliberately.',
    author: 'Apex Team',
    publishedTime: '2026-01-20T09:00:00.000Z',
    readingMinutes: 9,
    cluster: 'performance',
    body: [
      'Immutable fingerprinted assets cache forever in the browser. HTML and API responses cache at the edge with stale-while-revalidate so users get an instant response while the cache refreshes in the background.',
      'Expensive query results live in Redis behind a cache-aside helper, and the database itself serves reads from replicas.',
    ],
  },
  {
    slug: 'security-headers-that-matter',
    title: 'Security Headers That Actually Matter',
    excerpt:
      'A strict CSP with nonces, HSTS preload, and a locked-down Permissions-Policy stop the majority of client-side attacks.',
    author: 'Apex Team',
    publishedTime: '2026-02-02T09:00:00.000Z',
    readingMinutes: 6,
    cluster: 'security',
    body: [
      'Content-Security-Policy is the single highest-leverage header. A per-request nonce plus strict-dynamic neutralises most XSS.',
      'Pair it with HSTS preload, X-Content-Type-Options, and a minimal Permissions-Policy.',
    ],
  },
];

export async function getAllPosts(): Promise<Post[]> {
  return [...POSTS].sort((a, b) => b.publishedTime.localeCompare(a.publishedTime));
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return POSTS.find((p) => p.slug === slug) ?? null;
}
