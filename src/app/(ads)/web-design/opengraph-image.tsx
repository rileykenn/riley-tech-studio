import { DEFAULT_TOWN } from '../_lp/data';
import { landingOgImage, ogAlt, ogSize } from '../_lp/og';

export const alt = ogAlt(DEFAULT_TOWN);
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return landingOgImage(DEFAULT_TOWN);
}
