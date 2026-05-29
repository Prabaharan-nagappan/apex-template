import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';

const links = [
  { href: '/blog', label: 'Blog' },
  { href: '/products/apex-pro', label: 'Pricing' },
  { href: '/dashboard', label: 'Dashboard' },
];

/** Server Component nav. Only the theme toggle is a client island. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/80 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5"
      >
        <Link href="/" className="font-display text-xl tracking-tight">
          Apex<span className="text-accent">.</span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-sm text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
