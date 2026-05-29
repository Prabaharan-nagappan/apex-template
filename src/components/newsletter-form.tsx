'use client';

import { useState } from 'react';
import { z } from 'zod';
import { Button } from './ui/button';

const emailSchema = z.string().email('Enter a valid email address');

type Status = 'idle' | 'submitting' | 'success' | 'error';

/**
 * Client island: a validated subscribe form with inline error + toast-style
 * feedback. Posts to /api/subscribe (which is rate-limited server-side).
 */
export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit() {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setStatus('error');
      setMessage(parsed.error.issues[0]?.message ?? 'Invalid email');
      return;
    }
    setStatus('submitting');
    setMessage('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: parsed.data }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setStatus('success');
      setMessage('Subscribed. Check your inbox to confirm.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
          placeholder="you@example.com"
          aria-invalid={status === 'error'}
          className="min-h-11 flex-1 rounded-full border border-ink/20 bg-transparent px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <Button onClick={onSubmit} disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
        </Button>
      </div>
      {message && (
        <p
          role="status"
          aria-live="polite"
          className={
            status === 'error'
              ? 'mt-2 text-sm text-red-600'
              : 'mt-2 text-sm text-emerald-600'
          }
        >
          {message}
        </p>
      )}
    </div>
  );
}
