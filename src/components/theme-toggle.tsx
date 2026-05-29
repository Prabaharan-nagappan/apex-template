'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/**
 * Client island: dark-mode toggle. The initial theme is applied by an inline
 * script in <head> (see layout) to prevent a flash of the wrong theme (FOUC),
 * so this component only hydrates the interactive button.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
    setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage may be unavailable */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
    >
      {/* Avoid hydration mismatch: render a neutral icon until mounted. */}
      {mounted && theme === 'dark' ? '☀' : '☾'}
    </button>
  );
}
