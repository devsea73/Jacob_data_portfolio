import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Urbanist } from 'next/font/google';
import { profile } from '@/lib/content';
import './globals.css';

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-urbanist',
  display: 'swap',
});

// for the instruments: the flight card, the plane's tag, the names in orbit
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'swap',
});

const title = profile.name + ' · ' + profile.role;
const description =
  `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}: ` +
  '9+ years building cloud data platforms on Databricks and Snowflake, for healthcare, real-time analytics and generative AI.';

// The site's own address, so that shared links and search results point to it. Vercel fills this in by
// itself; anywhere else, set SITE_URL when building (https://example.com).
const site = process.env.SITE_URL;

export const metadata: Metadata = {
  ...(site && { metadataBase: new URL(site) }),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  authors: [{ name: profile.name }],
  icons: { icon: '/icon.svg' },
  openGraph: { type: 'website', siteName: profile.name, title, description, locale: 'en_US' }, // its picture: app/opengraph-image.png
  twitter: { card: 'summary_large_image', title, description },
};

export const viewport: Viewport = {
  themeColor: '#050a16',
  viewportFit: 'cover', // globals.css keeps the text clear of a notch (--left, --right)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={urbanist.variable + ' ' + mono.variable}>
      <body>{children}</body>
    </html>
  );
}
