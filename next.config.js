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
    // Exact replacements from the archived WordPress site.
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
      // Category catalogs and helpful fallback destinations for retired public content.
      // Use temporary redirects when there is no equivalent current page; keep the
      // old privacy-policy URL separate until an accurate current policy is approved.
      { source: '/combustion-air-control-usinghigh-temperature-dampers', destination: '/industries/power-generation', permanent: false },
      { source: '/main-steam-flow-control-with-triple-offset-butterfly-valves', destination: '/products/butterfly-valves/triple-offset', permanent: false },
      { source: '/pdc_product_category/automation', destination: '/product-finder', permanent: true },
      { source: '/pdc_product_category/control', destination: '/product-finder', permanent: true },
      { source: '/pdc_product_category/isolation', destination: '/product-finder', permanent: true },
      { source: '/pdc_product_family/accessories', destination: '/company/engineering', permanent: false },
      { source: '/pdc_product_family/check-valves', destination: '/contact', permanent: false },
      { source: '/pdc-product/choke-valve', destination: '/contact', permanent: false },
      { source: '/pdc-product/grooved-end', destination: '/contact', permanent: false },
      { source: '/pdc-product/male-thread-end', destination: '/contact', permanent: false },
      { source: '/pdc-product/plain-end', destination: '/contact', permanent: false },
      { source: '/pdc-product/short-form-wafer', destination: '/contact', permanent: false },
      { source: '/solutions', destination: '/industries', permanent: false },
      { source: '/triple-offset-butterfly-valves-offer-tight-shutoff-and-easy-operation-in-steam-applications-replacing-gate-valves', destination: '/products/butterfly-valves/triple-offset', permanent: false },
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
