import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllProducts, getProductById, formatPrice } from '@/content/products';
import { pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { Button } from '@/components/ui/button';

// ISR: product pages regenerate every 5 minutes (price/stock freshness).
export const revalidate = 300;

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ id: p.id }));
}

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return {};
  return pageMetadata({
    title: product.name,
    description: product.description,
    path: `/products/${product.id}`,
  });
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    offers: {
      '@type': 'Offer',
      price: (product.priceCents / 100).toFixed(2),
      priceCurrency: product.currency,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <JsonLd data={productJsonLd} />
      <span className="font-mono text-xs uppercase tracking-widest text-accent">License</span>
      <h1 className="mt-3 font-display text-5xl tracking-tight">{product.name}</h1>
      <p className="mt-4 text-lg text-ink/70">{product.description}</p>
      <div className="mt-8 flex items-center gap-4">
        <span className="font-display text-4xl">{formatPrice(product.priceCents)}</span>
        <span
          className={
            product.inStock
              ? 'rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-600'
              : 'rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-600'
          }
        >
          {product.inStock ? 'In stock' : 'Sold out'}
        </span>
      </div>
      {/* Conversion-optimised: single primary action, guest checkout implied. */}
      <Button size="lg" className="mt-8 w-full sm:w-auto" disabled={!product.inStock}>
        Buy now — guest checkout
      </Button>
    </div>
  );
}
