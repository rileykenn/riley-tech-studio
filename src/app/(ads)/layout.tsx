import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import { ADS_ID, GA4_ID, GOOGLE_TAG_ID } from './_lp/track';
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

// There is no cookie banner, so for visitors in the EEA, the UK and Switzerland
// Google's consent defaults are denied: the tag then runs for them without ad
// cookies, and with ads_data_redaction the click id is left out of the Ads pings
// sent without consent (the page's own attribution note in track.ts still keeps
// the click details for the lead). Nobody else is affected.
const CONSENT_DENIED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT',
  'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
  // EU outermost regions that Google geolocates as their own country codes.
  'GF', 'GP', 'MQ', 'RE', 'YT', 'MF', 'AX',
];
const CONSENT_DEFAULTS = JSON.stringify({
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  region: CONSENT_DENIED_REGIONS,
});

export default function AdsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={mona.variable}>
      <body>
        {children}
        <Analytics />
        {GOOGLE_TAG_ID || TAG_ID ? (
          <>
            {/* Consent defaults have to be queued before the tag loads, so this goes first. */}
            <Script id="gtag-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',${CONSENT_DEFAULTS});gtag('set','ads_data_redaction',true);gtag('js',new Date());${
                ADS_ID ? `gtag('config','${ADS_ID}',{allow_enhanced_conversions:true});` : ''
              }${GA4_ID ? `gtag('config','${GA4_ID}');` : ''}`}
            </Script>
            {/* The Google tag, exactly as the Google Ads account gives it (gtm.js + gtag('js')). */}
            {GOOGLE_TAG_ID ? (
              <Script src={`https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}`} strategy="afterInteractive" />
            ) : null}
            {TAG_ID ? (
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`} strategy="afterInteractive" />
            ) : null}
          </>
        ) : null}
      </body>
    </html>
  );
}
