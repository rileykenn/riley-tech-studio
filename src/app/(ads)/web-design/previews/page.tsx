import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PreviewTool } from '../../_lp/PreviewTool';

// Dev-only: choose which part of each client's site the landing page's previews
// show (the hero collage tile, the showcase's scroll and the phone screen).
// Saving goes through /api/dev/lp-previews, which rebuilds that client's images
// in public/lp and writes _lp/previews.json. A 404 outside `npm run dev`.
export const metadata: Metadata = {
  title: 'Preview settings',
  robots: { index: false, follow: false },
};

export default function PreviewSettingsPage() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <PreviewTool />;
}
