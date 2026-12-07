import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Our Work | Websites & Custom Software — Riley Tech Studio',
  description:
    'Case studies from the South Coast: the Sussex Inlet Golf Club rebuild with its interactive 3D course map, Stone Grill Huskisson, CleanRoute Pro and the Todays Stash MVP. Real clients, real reviews.',
  alternates: {
    canonical: 'https://www.rileytechstudio.com.au/work',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Our Work | Riley Tech Studio',
    description:
      'Case studies from the South Coast: Sussex Inlet Golf Club, Stone Grill Huskisson, CleanRoute Pro and Todays Stash — websites, booking systems and custom software.',
    type: 'website',
    url: 'https://www.rileytechstudio.com.au/work',
    siteName: 'Riley Tech Studio',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
};

const FeaturedWork = dynamic(() => import('@/components/FeaturedWork'));
const StonegrillShowcase = dynamic(() => import('@/components/StonegrillShowcase'));
// Custom software for The Cleaning Co Shellharbour. It was on the old home page until the landing page took that spot.
const CleanRouteShowcase = dynamic(() => import('@/components/CleanRouteShowcase'));
const StashShowcase = dynamic(() => import('@/components/StashShowcase'));
const Footer = dynamic(() => import('@/components/Footer'));

export default function WorkPage() {
  return (
    <main style={{ overflowX: 'hidden', width: '100%', maxWidth: '100%', paddingTop: '64px' }}>
      <Navbar />
      <FeaturedWork />
      <StonegrillShowcase />
      <CleanRouteShowcase />
      <StashShowcase />
      <Footer />
    </main>
  );
}
