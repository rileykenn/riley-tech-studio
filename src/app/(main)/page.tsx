import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';

const WannaSeeMore = dynamic(() => import('@/components/WannaSeeMore'));
const CleanRouteShowcase = dynamic(() => import('@/components/CleanRouteShowcase'));
const GoogleReviews = dynamic(() => import('@/components/GoogleReviews'));
const Contact = dynamic(() => import('@/components/Contact'));
const Footer = dynamic(() => import('@/components/Footer'));
const StickyQuoteBar = dynamic(() => import('@/components/StickyQuoteBar'));

// Compact homepage: hero with proof -> CleanRoute Pro as the flagship
// case study -> "wanna see more?" teaser out to /work (SIGC, Stonegrill,
// Todays Stash live there) -> reviews -> the one ask. Services, process
// and FAQ live on /about. One CTA string everywhere.

export default function Home() {
  return (
    <main
      style={{
        overflowX: 'hidden',
        width: '100%',
        maxWidth: '100%',
      }}
    >
      <Navbar />
      <Hero />
      <CleanRouteShowcase />
      <WannaSeeMore />
      <GoogleReviews />
      <Contact />
      <Footer />
      <StickyQuoteBar />
    </main>
  );
}
