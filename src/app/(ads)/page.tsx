import type { Metadata } from 'next';
import { DEFAULT_TOWN } from './_lp/data';
import { LandingPage, landingMetadata } from './_lp/LandingPage';

// The home page is the web design landing page, for the whole South Coast.
// Town versions live in ./web-design/[town]. /web-design itself redirects here
// (next.config.ts), so old links and ads still land on this page.
export const metadata: Metadata = {
  ...landingMetadata(DEFAULT_TOWN, '/'),
  // The layout keeps the town versions out of Google (paid traffic only).
  // The home page belongs in it.
  robots: { index: true, follow: true },
};

// Google takes the site's name from WebSite structured data on the home page,
// and only there (developers.google.com/search/docs/appearance/site-names), so
// the town versions leave it out. publisher is the business node LandingPage
// prints on this same page.
const SITE = 'https://www.rileytechstudio.com.au';
const webSiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Riley Tech Studio',
  url: SITE,
  publisher: { '@id': `${SITE}/#business` },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema).replace(/</g, '\\u003c') }}
      />
      <LandingPage town={DEFAULT_TOWN} path="/" />
    </>
  );
}
