import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { rateLimit } from '@/lib/rate-limit';

const schema = z.object({ email: z.string().email() });

// Rate-limited, validated subscribe endpoint (server side of NewsletterForm).
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anonymous';
  const { success, reset } = await rateLimit(`subscribe:${ip}`);
  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(reset) } },
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 422 });
  }

  // TODO: enqueue a double opt-in email via your async queue (BullMQ/Inngest).
  return NextResponse.json({ ok: true }, { status: 202 });
}
