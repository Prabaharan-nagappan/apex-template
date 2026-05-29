// Type declarations for the framework-agnostic security helpers (security.mjs),
// which is shared between next.config.mjs and TypeScript (middleware).
export function buildCsp(nonce?: string): string;
export function buildSecurityHeaders(): { key: string; value: string }[];
