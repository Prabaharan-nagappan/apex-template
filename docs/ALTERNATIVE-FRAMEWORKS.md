# Alternative framework branches (Astro & Qwik)

The spec calls for Astro and Qwik demonstration branches. They are **documented
here as a migration guide** rather than shipped as parallel non-working code,
because maintaining three full stacks in one repo dilutes quality. Create them
as git branches when you need them.

## Astro (`branch: astro`)
- **Model:** islands architecture, zero JS by default — a natural fit for the
  content routes (`/`, `/blog`). Use `client:visible` / `client:idle` directives
  instead of `'use client'`.
- **Reuse:** `src/lib/seo.ts`, `security.mjs`, `cache.ts`, and the Prisma schema
  port directly. Replace `next/image` with Astro's `<Image />`.
- **Hydration:** the newsletter form becomes an Astro island
  (`<NewsletterForm client:idle />`).

## Qwik (`branch: qwik`)
- **Model:** resumability — no hydration; the app resumes from serialized state,
  giving O(1) startup regardless of app size. Best for highly interactive pages.
- **Reuse:** SEO/JSON-LD builders and the data layer port over; components are
  rewritten with `component$` and `useSignal`.
- **Trade-off:** smaller ecosystem; choose when interactivity-heavy pages
  dominate and TTI is the primary metric.

## When to pick which
| Use case | Pick |
| --- | --- |
| Mostly content, some interactivity | **Next.js** (this default) or **Astro** |
| Static-heavy marketing/docs site | **Astro** |
| Highly interactive app, instant TTI critical | **Qwik** |
