import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOWNS, townBySlug } from '../../_lp/data';
import { LandingPage, landingMetadata } from '../../_lp/LandingPage';

// One version of the landing page per town, so the headline matches the
// search ("web design Nowra" lands on /web-design/nowra). Only the towns
// listed in data.ts exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return TOWNS.map((town) => ({ town: town.slug }));
}

type Props = { params: Promise<{ town: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { town: slug } = await params;
  const town = townBySlug(slug);
  return town ? landingMetadata(town, `/web-design/${town.slug}`) : {};
}

export default async function TownPage({ params }: Props) {
  const { town: slug } = await params;
  const town = townBySlug(slug);
  if (!town) notFound();
  return <LandingPage town={town} path={`/web-design/${town.slug}`} />;
}
