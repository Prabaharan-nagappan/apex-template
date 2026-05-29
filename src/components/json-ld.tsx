/**
 * Renders JSON-LD structured data. The object is serialised on the server so
 * it appears in the initial HTML for crawlers. Uses a type="application/ld+json"
 * script, which is exempt from CSP script-src restrictions.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Structured data is trusted, server-generated content.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
