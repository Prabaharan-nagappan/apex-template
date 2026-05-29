import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllPosts, getPostBySlug } from '@/content/posts';
import { pageMetadata, articleJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

// ISR: pre-render known slugs, regenerate at most every hour, and serve any
// new slug on demand (then cache it).
export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    publishedTime: post.publishedTime,
  });
}

export default async function BlogPost({ params }: Params) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl px-5 py-16">
      <JsonLd
        data={articleJsonLd({
          title: post.title,
          description: post.excerpt,
          path: `/blog/${post.slug}`,
          author: post.author,
          publishedTime: post.publishedTime,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <nav aria-label="Breadcrumb" className="font-mono text-xs text-ink/40">
        <Link href="/blog" className="hover:text-accent">
          ← Blog
        </Link>
      </nav>
      <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
        {post.title}
      </h1>
      <div className="mt-4 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-ink/40">
        <span>{post.author}</span>
        <span>·</span>
        <time dateTime={post.publishedTime}>
          {new Date(post.publishedTime).toLocaleDateString('en-US', { dateStyle: 'long' })}
        </time>
      </div>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink/85">
        {post.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </article>
  );
}
