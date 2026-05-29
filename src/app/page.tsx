import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NewsletterForm } from '@/components/newsletter-form';
import { JsonLd } from '@/components/json-ld';
import { faqJsonLd } from '@/lib/seo';
import { getAllPosts } from '@/content/posts';

// Pure Server Component, statically generated. Zero client JS except islands.
export const dynamic = 'force-static';

const features = [
  { k: 'RSC', t: 'Server-first rendering', d: 'HTML by default; hydrate only interactive islands.' },
  { k: 'EDGE', t: 'Edge-first delivery', d: 'Global TTFB under 100 ms with middleware at the edge.' },
  { k: 'CACHE', t: 'Four-layer caching', d: 'Browser, CDN, Redis, and database read replicas.' },
  { k: 'SEC', t: 'Security by design', d: 'Strict CSP, HSTS, OWASP-2025 mitigations built in.' },
  { k: 'SEO', t: 'SEO as architecture', d: 'JSON-LD, clean URLs, auto sitemap, full crawlable HTML.' },
  { k: 'OPS', t: 'Observability', d: 'RUM vitals, OpenTelemetry-ready, CI performance gating.' },
];

const faqs = [
  { question: 'What rendering strategy does Apex use?', answer: 'Server-first: RSC by default, SSG/ISR for content, streaming SSR for dynamic pages, and Client Components only for interactive islands.' },
  { question: 'What is the JavaScript budget?', answer: 'Each interactive page must ship 400 KB or less of gzipped JavaScript, enforced in CI by size-limit.' },
  { question: 'Which hosts are supported?', answer: 'Vercel by default, with a Cloudflare Pages branch and optional AWS CDK configuration.' },
];

export default async function HomePage() {
  const posts = await getAllPosts();
  const latest = posts.slice(0, 3);

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">
          2026 high-performance starter
        </p>
        <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">
          Ship the web at the
          <span className="text-accent"> speed of the edge.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink/70">
          A forkable, production-ready template that encodes server-first rendering, multi-layer
          caching, security-by-design, and SEO-as-architecture — green Core Web Vitals out of the box.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/blog">
            <Button size="lg">Read the docs</Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline">
              Live dashboard demo
            </Button>
          </Link>
        </div>

        {/* Trust signals */}
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-ink/50">
          <span>LCP ≤ 2.5s</span>
          <span>INP ≤ 200ms</span>
          <span>CLS ≤ 0.1</span>
          <span>TTFB &lt; 100ms</span>
          <span>JS ≤ 400KB</span>
          <span>WCAG 2.2 AA</span>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-ink/10 bg-ink/[0.02]">
        <div className="mx-auto grid max-w-6xl gap-px overflow-hidden px-5 py-px sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.k} className="bg-paper p-8">
              <span className="font-mono text-xs tracking-widest text-accent">{f.k}</span>
              <h2 className="mt-3 font-display text-2xl">{f.t}</h2>
              <p className="mt-2 text-sm text-ink/70">{f.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Latest posts (pillar-cluster internal linking) */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">From the engineering blog</h2>
          <Link href="/blog" className="text-sm text-accent hover:underline">
            All posts →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {latest.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group rounded-2xl border border-ink/10 p-6 transition-colors hover:border-ink/30"
            >
              <span className="font-mono text-xs uppercase tracking-widest text-ink/40">
                {post.cluster}
              </span>
              <h3 className="mt-2 font-display text-xl leading-snug group-hover:text-accent">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-ink/60">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA + newsletter island */}
      <section className="mx-auto max-w-6xl px-5 pb-8">
        <div className="rounded-3xl bg-ink px-8 py-14 text-paper">
          <h2 className="max-w-lg font-display text-4xl">Build something fast. Keep it fast.</h2>
          <p className="mt-3 max-w-md text-paper/70">
            Get performance and architecture notes. No spam, unsubscribe anytime.
          </p>
          <div className="mt-6">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
