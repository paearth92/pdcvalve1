import type { MetadataRoute } from 'next';
import { industryContent } from '@/data/industries/content';
import { productFamiliesData } from '@/data/product-families';
import { productContent } from '@/data/products/content';
import { isPublishedSite, PDC_SITE_ORIGIN } from '@/lib/search-indexing';

const publicPages = [
  "/",
  "/company",
  "/company/about",
  "/company/engineering",
  "/company/find-a-distributor",
  "/company/location",
  "/company/manufacturing",
  "/company/quality",
  "/contact",
  "/industries",
  "/product-finder",
  "/products",
  "/resources",
  "/resources/brochures",
  "/resources/cad",
  "/resources/certifications",
  "/resources/datasheets",
  "/resources/manuals",
  "/terms-and-conditions"
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isPublishedSite) return [];
  const publicRoutes = [
    ...publicPages,
    ...industryContent.map(({ slug }) => `/industries/${slug}`),
    ...productFamiliesData.map(({ slug }) => `/products/${slug}`),
    ...productContent.filter(({ seo }) => !seo?.noIndex).map(
      ({ familySlug, slug }) => `/products/${familySlug}/${slug}`
    ),
  ];
  return Array.from(new Set(publicRoutes)).map((path) => ({ url: new URL(path, PDC_SITE_ORIGIN).href }));
}
