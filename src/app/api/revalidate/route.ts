import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { env } from '@/lib/env';

/**
 * Cache-invalidation webhook. Your CMS (Sanity/Contentful) calls this on
 * publish so ISR pages refresh immediately instead of waiting for revalidate.
 * Protected by a shared secret in the `x-revalidate-secret` header.
 */
const bodySchema = z.object({
  path: z.string().startsWith('/').optional(),
  tag: z.string().min(1).optional(),
});

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret');
  if (secret !== env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || (!parsed.data.path && !parsed.data.tag)) {
    return NextResponse.json({ error: 'Provide a `path` or `tag`.' }, { status: 400 });
  }

  if (parsed.data.path) revalidatePath(parsed.data.path);
  if (parsed.data.tag) revalidateTag(parsed.data.tag);

  return NextResponse.json({ revalidated: true, ...parsed.data, now: Date.now() });
}
