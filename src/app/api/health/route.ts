import { NextResponse } from 'next/server';

// Liveness/readiness probe used by Docker HEALTHCHECK and synthetic monitors.
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    { status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
