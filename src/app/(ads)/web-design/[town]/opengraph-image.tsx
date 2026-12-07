import { DEFAULT_TOWN, TOWNS, townBySlug } from '../../_lp/data';
import { landingOgImage, ogSize } from '../../_lp/og';

// One alt for every town: this export is static, the picture itself names the town.
export const alt = 'Web design by Riley Tech Studio. Get a free demo site before you pay.';
export const size = ogSize;
export const contentType = 'image/png';

export function generateStaticParams() {
  return TOWNS.map((town) => ({ town: town.slug }));
}

export default async function Image({ params }: { params: Promise<{ town: string }> }) {
  const { town: slug } = await params;
  return landingOgImage(townBySlug(slug) ?? DEFAULT_TOWN);
}
