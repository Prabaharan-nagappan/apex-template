'use client';

import { useReportWebVitals } from 'next/web-vitals';

/**
 * Real User Monitoring (RUM). Streams Core Web Vitals (LCP, INP, CLS, TTFB…)
 * to your analytics endpoint. Wire this to Vercel Analytics / Sentry / Datadog.
 * Uses sendBeacon so it never blocks navigation.
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      id: metric.id,
      path: window.location.pathname,
    });
    const url = '/api/vitals';
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, body);
    } else {
      void fetch(url, { body, method: 'POST', keepalive: true });
    }
  });
  return null;
}
