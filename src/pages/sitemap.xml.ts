import { collections, models } from '../lib/catalog';

export function GET({ site }: { site: URL }) {
  const paths = [
    '/',
    '/cari-model',
    '/katalog',
    '/tentang',
    '/kontak',
    '/privasi',
    '/ketentuan',
    ...collections.map((collection) => `/koleksi/${collection.slug}`),
    ...models.map((model) => `/model/${model.id}`)
  ];
  const urls = paths
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
}
