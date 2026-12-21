export const PDC_SITE_ORIGIN = 'https://pdcvalve.com';
export const isPublishedSite =
  process.env.NODE_ENV === 'production' &&
  (!(process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV) ||
    (process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV) === 'production') &&
  (!process.env.CONTEXT || process.env.CONTEXT === 'production');
