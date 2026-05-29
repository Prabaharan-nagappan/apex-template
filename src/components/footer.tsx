import Link from 'next/link';

const columns = [
  {
    title: 'Product',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/products/apex-pro', label: 'Pricing' },
      { href: '/dashboard', label: 'Dashboard' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/sitemap.xml', label: 'Sitemap' },
      { href: '/robots.txt', label: 'Robots' },
      { href: '/api/health', label: 'Status' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-3">
        <div>
          <p className="font-display text-lg">
            Apex<span className="text-accent">.</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-ink/60">
            The server-first, edge-first high-performance website template.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-ink/50">
              {col.title}
            </h2>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink/70 transition-colors hover:text-ink"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink/10 py-6 text-center text-xs text-ink/50">
        © {new Date().getFullYear()} Apex Template · MIT Licensed
      </div>
    </footer>
  );
}
