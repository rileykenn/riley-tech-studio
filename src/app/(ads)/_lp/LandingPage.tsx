import type { Metadata } from 'next';
import { ABN, clientsNear, EMAIL, RESULTS_CLIENT, SHOW_RESULTS, type Town } from './data';
import { Header, Hero } from './Hero';
import { QuoteDialog } from './QuoteDialog';
import { Compare } from './Compare';
import { ContentSection } from './ContentSection';
import { Closing, Footer, Reviews } from './Sections';
import { Showcase } from './Showcase';
import { StickyBar } from './StickyBar';
import { Transformation } from './Transformation';

/** Page title and description for a town version of the landing page. */
export function landingMetadata(town: Town, path: string): Metadata {
  const title = `Web Design ${town.label} | Free Demo, Fixed Price | Riley Tech Studio`;
  const description = `Custom websites for ${town.region} businesses, built by Riley near Sussex Inlet. Get a free demo first. Like it? Fixed price in writing. If not, you owe nothing.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    // The share picture comes from opengraph-image.tsx beside each page, one per town.
    openGraph: {
      title,
      description,
      type: 'website',
      url: path,
      siteName: 'Riley Tech Studio',
      locale: 'en_AU',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Structured data for the page: who Riley Tech Studio is and the town this version serves. */
function landingSchema(town: Town, path: string) {
  const site = 'https://www.rileytechstudio.com.au';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: `${site}${path}`,
    name: `Web Design ${town.label} | Riley Tech Studio`,
    inLanguage: 'en-AU',
    about: {
      '@type': 'ProfessionalService',
      '@id': `${site}/#business`,
      name: 'Riley Tech Studio',
      url: site,
      telephone: '+61499545069',
      email: EMAIL,
      taxID: ABN,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Cudmirrah',
        postalCode: '2540',
        addressRegion: 'NSW',
        addressCountry: 'AU',
      },
      areaServed: { '@type': 'Place', name: `${town.label}, NSW` },
      makesOffer: {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Website design', areaServed: `${town.label}, NSW` },
      },
    },
  };
}

export function LandingPage({ town, path }: { town: Town; path: string }) {
  const order = clientsNear(town);
  // When the results section is on the page, it shows RESULTS_CLIENT's site straight
  // after the Showcase, so the Showcase opens on another nearby client (never the
  // hero's review either).
  const showcaseFirst =
    SHOW_RESULTS && town.showcaseFirst === RESULTS_CLIENT
      ? (order.find((s) => s !== RESULTS_CLIENT && s !== town.heroReview) ?? town.showcaseFirst)
      : town.showcaseFirst;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(landingSchema(town, path)).replace(/</g, '\\u003c') }}
      />
      <a href="#main" className="skip-link">
        Skip to the page
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero town={town} />
        <Showcase first={showcaseFirst} order={order} />
        <Transformation />
        <ContentSection />
        <Compare />
        <Reviews heroReview={town.heroReview} showcaseFirst={showcaseFirst} lead={town.reviewLead} />
        <Closing town={town.label} />
      </main>
      <Footer />
      <QuoteDialog town={town.label} />
      <StickyBar />
    </>
  );
}
