import 'server-only';

export interface Product {
  id: string;
  name: string;
  priceCents: number;
  currency: 'USD';
  description: string;
  inStock: boolean;
}

const PRODUCTS: Product[] = [
  {
    id: 'apex-pro',
    name: 'Apex Pro License',
    priceCents: 9900,
    currency: 'USD',
    description: 'Commercial license with priority support and private add-ons.',
    inStock: true,
  },
  {
    id: 'apex-team',
    name: 'Apex Team License',
    priceCents: 29900,
    currency: 'USD',
    description: 'Up to 10 seats, SSO config examples, and onboarding.',
    inStock: true,
  },
];

export async function getAllProducts(): Promise<Product[]> {
  return PRODUCTS;
}

export async function getProductById(id: string): Promise<Product | null> {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

export function formatPrice(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}
