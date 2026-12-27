import type { MetadataRoute } from 'next';

// Blocked until launch is approved. A sitemap is added when indexing is switched on.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
