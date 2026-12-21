import type { MetadataRoute } from 'next';
import { isPublishedSite, PDC_SITE_ORIGIN } from '@/lib/search-indexing';

export default function robots(): MetadataRoute.Robots {
  if (!isPublishedSite) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/portal', '/admin', '/api/'] },
    sitemap: `${PDC_SITE_ORIGIN}/sitemap.xml`,
  };
}
