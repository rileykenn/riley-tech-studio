import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import { ADS_ID, GA4_ID } from './_lp/track';
import './ads.css';

// The Google Ads landing page has its own root layout so it can look and load
// nothing like the rest of the site: no site nav, no site styles, no 3D.
// One font family does everything; its width axis gives the condensed headlines.
const mona = Mona_Sans({
  subsets: ['latin'],
  display: 'swap',
  axes: ['wdth'],
  variable: '--font-mona',
});

export const viewport: Viewport = {
  themeColor: '#f3f4f1',
  colorScheme: 'light',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.rileytechstudio.com.au'),
  // Paid traffic only. Kept out of Google's index so the near-identical town
  // versions never compete with, or count against, the main site.
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  formatDetection: { telephone: false },
};

const TAG_ID = ADS_ID || GA4_ID;

export default function AdsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={mona.variable}>
      <body>
        {children}
        <Analytics />
        {TAG_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} strategy="afterInteractive" />
            <Script id="gtag-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${
                ADS_ID ? `gtag('config','${ADS_ID}',{allow_enhanced_conversions:true});` : ''
              }${GA4_ID ? `gtag('config','${GA4_ID}');` : ''}`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
