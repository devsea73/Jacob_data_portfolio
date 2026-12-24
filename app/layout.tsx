import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import KeepPlace from '@/components/KeepPlace';
import { Toaster } from '@/components/ui/sonner';
import { profile } from '@/lib/content';
import './globals.css';

// one family for everything: wide and heavy for the name and the headings, plain for the rest
const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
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
  themeColor: '#093a44',
  viewportFit: 'cover', // globals.css keeps the text clear of a notch (wrap)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the theme's class is set before the page is drawn, hence suppressHydrationWarning
    <html lang="en" className={mona.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <KeepPlace />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
