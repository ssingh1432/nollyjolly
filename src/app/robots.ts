import type { MetadataRoute } from 'next';

// Blocked until launch is approved. When indexing is switched on, name /sitemap.xml here.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
