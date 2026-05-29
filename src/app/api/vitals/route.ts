import { NextResponse, type NextRequest } from 'next/server';

/**
 * RUM ingestion endpoint for Core Web Vitals sent by the WebVitals island.
 * Forward to your analytics provider (Sentry/Datadog/Vercel). Kept minimal
 * here; never block the response.
 */
export async function POST(req: NextRequest) {
  try {
    const metric = await req.json();
    if (process.env.NODE_ENV === 'development') {
      console.warn('[web-vitals]', metric.name, metric.value, metric.rating);
    }
    // TODO: forward `metric` to your observability backend here.
  } catch {
    // Ignore malformed beacons.
  }
  return new NextResponse(null, { status: 204 });
}
