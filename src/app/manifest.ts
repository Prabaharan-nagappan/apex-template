import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: env.NEXT_PUBLIC_SITE_NAME,
    short_name: 'Apex',
    description: 'High-performance website template.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fdfdf8',
    theme_color: '#1a1b26',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
