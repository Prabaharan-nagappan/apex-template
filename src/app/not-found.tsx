import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-5 py-32 text-center">
      <p className="font-mono text-sm tracking-widest text-accent">404</p>
      <h1 className="mt-4 font-display text-4xl">Page not found</h1>
      <p className="mt-3 text-ink/60">
        The page you are looking for moved or never existed.
      </p>
      <Link href="/" className="mt-8">
        <Button>Back home</Button>
      </Link>
    </div>
  );
}
