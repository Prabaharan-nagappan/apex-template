import Link from 'next/link';
import type { Metadata } from 'next';
import { getAllPosts } from '@/content/posts';
import { pageMetadata } from '@/lib/seo';

// Static Site Generation: the listing is built at build time.
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Engineering Blog',
  description: 'Notes on performance, security, and architecture.',
  path: '/blog',
});

export default async function BlogIndex() {
  const posts = await getAllPosts();
  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-5xl tracking-tight">Engineering Blog</h1>
      <p className="mt-3 text-ink/60">Performance, security, and architecture.</p>
      <ul className="mt-12 divide-y divide-ink/10">
        {posts.map((post) => (
          <li key={post.slug} className="py-6">
            <Link href={`/blog/${post.slug}`} className="group block">
              <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink/40">
                <span className="text-accent">{post.cluster}</span>
                <span>·</span>
                <time dateTime={post.publishedTime}>
                  {new Date(post.publishedTime).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </time>
                <span>·</span>
                <span>{post.readingMinutes} min</span>
              </div>
              <h2 className="mt-2 font-display text-2xl group-hover:text-accent">
                {post.title}
              </h2>
              <p className="mt-1 text-ink/60">{post.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
