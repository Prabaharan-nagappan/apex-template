import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from '@/components/ui/skeleton';
import { pageMetadata } from '@/lib/seo';

// Streaming SSR: the shell renders instantly; data-heavy widgets stream in.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  title: 'Dashboard',
  description: 'A streaming server-rendered dashboard demo.',
  path: '/dashboard',
});

// Simulates an async data source (DB/API). Each widget resolves independently.
async function getMetric(label: string, value: string, delayMs: number) {
  await new Promise((r) => setTimeout(r, delayMs));
  return { label, value };
}

async function MetricCard({
  label,
  value,
  delayMs,
}: {
  label: string;
  value: string;
  delayMs: number;
}) {
  const metric = await getMetric(label, value, delayMs);
  return (
    <div className="rounded-2xl border border-ink/10 p-6">
      <p className="font-mono text-xs uppercase tracking-widest text-ink/40">{metric.label}</p>
      <p className="mt-2 font-display text-4xl">{metric.value}</p>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-ink/10 p-6">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-3 h-9 w-28" />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-display text-4xl tracking-tight">Dashboard</h1>
      <p className="mt-2 text-ink/60">
        Streaming SSR — the page shell is interactive immediately while each widget
        resolves on the server and streams in independently.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Each Suspense boundary streams as soon as its data is ready. */}
        <Suspense fallback={<CardSkeleton />}>
          <MetricCard label="p75 LCP" value="1.8 s" delayMs={300} />
        </Suspense>
        <Suspense fallback={<CardSkeleton />}>
          <MetricCard label="p75 INP" value="84 ms" delayMs={600} />
        </Suspense>
        <Suspense fallback={<CardSkeleton />}>
          <MetricCard label="CLS" value="0.02" delayMs={900} />
        </Suspense>
        <Suspense fallback={<CardSkeleton />}>
          <MetricCard label="Edge TTFB" value="41 ms" delayMs={1200} />
        </Suspense>
      </div>
    </div>
  );
}
