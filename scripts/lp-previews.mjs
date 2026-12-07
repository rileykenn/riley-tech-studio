// Cuts a client's landing page images (public/lp) out of its full-page captures
// (lp-captures/, made by scripts/lp-capture.mjs), using the settings in
// src/app/(ads)/_lp/previews.json. The preview settings page (/web-design/previews,
// while `npm run dev` is running) runs this when you press Save.
//
// Usage:
//   node scripts/lp-previews.mjs <slug> [<slug> ...]   rebuild from previews.json
//   node scripts/lp-previews.mjs --all                  rebuild every client
//   node scripts/lp-previews.mjs --set <slug> <tile> <pageStart> <pageEnd> <phone>
//       check new settings against the captures, rebuild, then save them
//
// Every number is CSS px down the page: the desktop page is 1440 wide, the phone page 390.

import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const CAPTURES = path.join(ROOT, 'lp-captures');
const OUT = path.join(ROOT, 'public', 'lp');
const SETTINGS = path.join(ROOT, 'src', 'app', '(ads)', '_lp', 'previews.json');

// The sizes the landing page uses (Hero.tsx, Showcase.tsx, Transformation.tsx, Sections.tsx).
// One desktop screen is 1440x900: the collage tile's area, and what the 16:10 browser frame shows at once.
const DESKTOP = { width: 1440, screen: 900 };
// The phone picture is one 390x844 screen, cut from a capture taken at 2x.
const PHONE = { width: 390, screen: 844, scale: 2 };
const TILE_WIDTHS = [640, 360];
const PAGE_WIDTHS = [1280, 900, 560];

class SettingsError extends Error {}

// Quality 75 keeps the pictures sharp at the size the page shows them, without making them heavy.
const webp = (image) => image.webp({ quality: 75, effort: 6 }).toBuffer();

/**
 * Reads a capture once, so every cut comes from the same picture even if a new
 * capture lands part way through.
 */
async function load(file, slug) {
  try {
    const data = await readFile(file);
    return { data, ...(await sharp(data).metadata()) };
  } catch {
    throw new SettingsError(`No capture for ${slug} yet (${path.relative(ROOT, file)}). Capture the live site first.`);
  }
}

/** Builds and writes one client's images. Returns the 900-wide page image's height. */
async function build(slug, s) {
  const desktop = await load(path.join(CAPTURES, `${slug}-desktop.jpg`), slug);
  const mobile = await load(path.join(CAPTURES, `${slug}-mobile.jpg`), slug);
  if (desktop.width !== DESKTOP.width || mobile.width !== PHONE.width * PHONE.scale) {
    throw new SettingsError(`The captures for ${slug} are the wrong width. Capture the live site again.`);
  }
  const mobileHeight = Math.floor(mobile.height / PHONE.scale);

  for (const key of ['tile', 'pageStart', 'pageEnd', 'phone']) {
    if (!Number.isInteger(s[key]) || s[key] < 0) throw new SettingsError(`${key} must be a whole number of px, 0 or more.`);
  }
  if (s.tile + DESKTOP.screen > desktop.height) {
    throw new SettingsError(`The tile runs past the bottom of the page. Its top can be at most ${desktop.height - DESKTOP.screen}px.`);
  }
  if (s.pageEnd > desktop.height) {
    throw new SettingsError(`The scroll ends past the bottom of the page (${desktop.height}px).`);
  }
  if (s.pageEnd - s.pageStart < DESKTOP.screen) {
    throw new SettingsError(`The scroll must cover at least one screen: end it ${DESKTOP.screen}px or more after it starts.`);
  }
  if (s.phone + PHONE.screen > mobileHeight) {
    throw new SettingsError(`The phone screen runs past the bottom of the page. Its top can be at most ${mobileHeight - PHONE.screen}px.`);
  }

  const span = s.pageEnd - s.pageStart;
  const files = {};
  for (const w of TILE_WIDTHS) {
    files[`${slug}-tile-${w}.webp`] = await webp(
      sharp(desktop.data)
        .extract({ left: 0, top: s.tile, width: DESKTOP.width, height: DESKTOP.screen })
        .resize(w, Math.round((w * DESKTOP.screen) / DESKTOP.width)),
    );
  }
  for (const w of PAGE_WIDTHS) {
    files[`${slug}-page-${w}.webp`] = await webp(
      sharp(desktop.data)
        .extract({ left: 0, top: s.pageStart, width: DESKTOP.width, height: span })
        // Height worked out the same way as pageHeight() in data.ts, so the page's width and height attributes match.
        .resize(w, Math.round((span * w) / DESKTOP.width), { fit: 'fill' }),
    );
  }
  files[`${slug}-phone.webp`] = await webp(
    sharp(mobile.data)
      .extract({
        left: 0,
        top: s.phone * PHONE.scale,
        width: PHONE.width * PHONE.scale,
        height: PHONE.screen * PHONE.scale,
      })
      .resize(PHONE.width, PHONE.screen),
  );
  // Every image is made before any is written, so a failure leaves the old set whole.
  for (const [name, data] of Object.entries(files)) await writeFile(path.join(OUT, name), data);
  return Math.round((span * 900) / DESKTOP.width);
}

const readSettings = async () => JSON.parse(await readFile(SETTINGS, 'utf8'));

try {
  const args = process.argv.slice(2);
  if (args[0] === '--set') {
    const [slug, ...nums] = args.slice(1);
    if (!/^[a-z0-9-]+$/.test(slug ?? '') || nums.length !== 4 || !nums.every((n) => /^\d+$/.test(n))) {
      throw new SettingsError('Usage: node scripts/lp-previews.mjs --set <slug> <tile> <pageStart> <pageEnd> <phone>');
    }
    const [tile, pageStart, pageEnd, phone] = nums.map(Number);
    const next = { tile, pageStart, pageEnd, phone };
    const pageH = await build(slug, next);
    // Saved only once the images are built, so the settings always match what the page shows.
    // Written to a spare file and swapped in, so previews.json is never half written.
    const settings = await readSettings();
    settings[slug] = next;
    await writeFile(`${SETTINGS}.tmp`, JSON.stringify(settings, null, 2) + '\n');
    await rename(`${SETTINGS}.tmp`, SETTINGS);
    console.log(JSON.stringify({ slug, pageH, ...next }));
  } else {
    const settings = await readSettings();
    const slugs = args.includes('--all') ? Object.keys(settings) : args;
    if (!slugs.length) throw new SettingsError('Usage: node scripts/lp-previews.mjs <slug> [<slug> ...] | --all');
    for (const slug of slugs) {
      if (!settings[slug]) throw new SettingsError(`${slug} is not in previews.json.`);
      console.log(JSON.stringify({ slug, pageH: await build(slug, settings[slug]) }));
    }
  }
} catch (error) {
  console.error(error instanceof SettingsError ? error.message : error);
  process.exit(1);
}
