import './globals.css';
import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import { isPublishedSite, PDC_SITE_ORIGIN } from '@/lib/search-indexing';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(PDC_SITE_ORIGIN),
  ...(isPublishedSite ? {
    verification: {
      google: '4OcGNe7De0NqXJ333DEah5UxYwGS7eGpIR0tgEIDpiM',
      other: { 'msvalidate.01': '1C92605D15119AE4152BC47EE564A0B4' },
    },
  } : {}),
  title: 'PDC Valve & Actuators | Precision Flow Control Solutions',
  description:
    'PDC Valve & Actuators designs and manufactures high-performance valves and actuators for industrial flow control applications worldwide.',
  icons: {
    icon: '/images/pdc-logo.png',
    shortcut: '/images/pdc-logo.png',
    apple: '/images/pdc-logo.png',
  },
  openGraph: {
    title: 'PDC Valve & Actuators | Precision Flow Control Solutions',
    description:
      'High-performance valves and actuators for industrial flow control applications worldwide.',
    type: 'website',
    images: ['/images/pdc-logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PDC Valve & Actuators | Precision Flow Control Solutions',
    description:
      'High-performance valves and actuators for industrial flow control applications worldwide.',
    images: ['/images/pdc-logo.png'],
  },
  robots: isPublishedSite
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
