import type { MetadataRoute } from 'next';
import { sitemapEntries } from '@/lib/catalog';
import { siteUrl } from '@/lib/site';

// Read on each request, so a newly published or withdrawn product shows at once.
export const dynamic = 'force-dynamic';

/** Ready for launch. Search engines stay blocked (robots.ts) until indexing is approved. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products } = await sitemapEntries();
  const paths = ['/', '/help', ...categories.map((key) => `/categories/${key}`), ...products.map((h) => `/products/${h}`)];
  return paths.map((path) => ({ url: new URL(path, siteUrl()).href }));
}
