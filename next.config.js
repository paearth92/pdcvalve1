const portalHeaders = [
  { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  outputFileTracingRoot: __dirname,
  images: { unoptimized: true },
  experimental: {
    serverActions: { bodySizeLimit: '5mb' },
  },
  async redirects() {
    // Preserve public URLs from the archived WordPress site's sitemap.
    // Only redirect to a matching, published replacement; leave retired content alone.
    return [
      { source: '/category/butterfly-damper-valves', destination: '/products/butterfly-damper-valves', permanent: true },
      { source: '/category/butterfly-valves', destination: '/products/butterfly-valves', permanent: true },
      { source: '/company/contact', destination: '/contact', permanent: true },
      { source: '/document_type/brochure', destination: '/resources/brochures', permanent: true },
      { source: '/find-a-distributor', destination: '/company/find-a-distributor', permanent: true },
      { source: '/markets', destination: '/industries', permanent: true },
      { source: '/markets/air-management', destination: '/industries/air-management', permanent: true },
      { source: '/markets/chemical', destination: '/industries/chemical', permanent: true },
      { source: '/markets/oil-and-gas', destination: '/industries/oil-and-gas', permanent: true },
      { source: '/markets/petrochemical', destination: '/industries/petrochemical', permanent: true },
      { source: '/markets/power', destination: '/industries/power-generation', permanent: true },
      { source: '/markets/water-wastewater', destination: '/industries/water-and-wastewater', permanent: true },
      { source: '/pdc_product_family/butterfly-damper-valves', destination: '/products/butterfly-damper-valves', permanent: true },
      { source: '/pdc_product_family/butterfly-valves', destination: '/products/butterfly-valves', permanent: true },
      { source: '/pdc_product_family/electric-actuator', destination: '/products/electric-actuators', permanent: true },
      { source: '/pdc_product_family/pneumatic-actuator', destination: '/products/pneumatic-actuators', permanent: true },
      { source: '/pdc-product/combustion-valve', destination: '/products/butterfly-damper-valves/combustion-valve', permanent: true },
      { source: '/pdc-product/double-acting', destination: '/products/pneumatic-actuators/double-acting', permanent: true },
      { source: '/pdc-product/econotrol', destination: '/products/butterfly-damper-valves/econotrol', permanent: true },
      { source: '/pdc-product/excel', destination: '/products/butterfly-damper-valves/excel', permanent: true },
      { source: '/pdc-product/flanged-end', destination: '/products/butterfly-damper-valves/flanged-end', permanent: true },
      { source: '/pdc-product/high-performance-bv', destination: '/products/butterfly-valves/high-performance', permanent: true },
      { source: '/pdc-product/medium-duty', destination: '/products/butterfly-damper-valves/medium-duty', permanent: true },
      { source: '/pdc-product/pdcq', destination: '/products/electric-actuators/pdcq', permanent: true },
      { source: '/pdc-product/pdcs', destination: '/products/electric-actuators/pdcs', permanent: true },
      { source: '/pdc-product/reduced-port', destination: '/products/butterfly-damper-valves/reduced-port', permanent: true },
      { source: '/pdc-product/spring-return', destination: '/products/pneumatic-actuators/spring-return', permanent: true },
      { source: '/pdc-product/thread-end', destination: '/products/butterfly-damper-valves/thread-end', permanent: true },
      { source: '/pdc-product/triple-offset', destination: '/products/butterfly-valves/triple-offset', permanent: true },
      { source: '/request-a-quote', destination: '/contact', permanent: true },
    ];
  },
  async headers() {
    return ['/portal/:path*', '/admin/:path*', '/api/portal/:path*'].map((source) => ({
      source,
      headers: portalHeaders,
    }));
  },
};

module.exports = nextConfig;
