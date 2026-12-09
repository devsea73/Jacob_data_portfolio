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

// for the instrument-style labels: coordinates, dates, section numbers
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: profile.name + ' · ' + profile.role,
  description:
    profile.name + ', ' + profile.role.toLowerCase() + ' in ' + profile.location + ': ' +
    '9+ years building cloud data platforms on Databricks and Snowflake for healthcare and SaaS.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#050a16',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={urbanist.variable + ' ' + mono.variable} suppressHydrationWarning>
      <head>
        {/* Marks that scripts run, before anything paints, so reveal animations can start hidden. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
