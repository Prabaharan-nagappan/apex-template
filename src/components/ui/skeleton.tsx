import { cn } from '@/lib/utils';

/** Loading placeholder. Pair with React Suspense fallbacks to avoid CLS. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-md bg-ink/10', className)}
    />
  );
}
