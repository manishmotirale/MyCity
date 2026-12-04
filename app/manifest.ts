import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MyCity — Civic Issue Reporting & Resolution',
    short_name: 'MyCity',
    description:
      'Report local street issues with AI-assisted drafting and OpenStreetMap pins, back neighbourhood reports, and track verified repairs.',
    start_url: '/',
    display: 'standalone',
    background_color: '#060b14',
    theme_color: '#0ea5e9',
    icons: [
      {
        src: '/mycity.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
