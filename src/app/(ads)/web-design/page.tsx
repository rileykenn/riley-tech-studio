import { DEFAULT_TOWN } from '../_lp/data';
import { LandingPage, landingMetadata } from '../_lp/LandingPage';

// The Google Ads landing page. Town versions live in ./[town].
export const metadata = landingMetadata(DEFAULT_TOWN, '/web-design');

export default function WebDesignPage() {
  return <LandingPage town={DEFAULT_TOWN} path="/web-design" />;
}
