// Takes full-page screenshots of a client's live site for the preview settings
// page (/web-design/previews): the whole page 1440px wide, as on a desktop, and
// 390px wide as on a phone (at 2x, so the phone picture stays sharp).
// They are saved as JPEGs in lp-captures/, which is not public and not in git.
// The landing page's own images are cut from these by scripts/lp-previews.mjs.
//
// Usage: node scripts/lp-capture.mjs <slug> <https url>
// Uses Google Chrome. Set CHROME_PATH if it is not in the usual Mac place.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

const [slug, url] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(slug ?? '') || !/^https:\/\/\S+$/.test(url ?? '')) {
  console.error('Usage: node scripts/lp-capture.mjs <slug> <https url>');
  process.exit(1);
}

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(process.cwd(), 'lp-captures');
// Very tall pages are cut off here, in CSS px. Screenshots much taller than this can
// come out blank, and no preview needs to start that far down a page.
const MAX_HEIGHT = { desktop: 12000, mobile: 8000 };
const settle = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function capture(browser, kind, viewport) {
  const page = await browser.newPage();
  try {
    await page.setViewport(viewport);
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    // Walk down the page so lazy images and scroll reveals load, then go back to the top.
    const fullHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < Math.min(fullHeight, MAX_HEIGHT[kind]); y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await settle(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await settle(1500);
    const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), MAX_HEIGHT[kind]);
    const png = await page.screenshot({
      clip: { x: 0, y: 0, width: viewport.width, height },
      captureBeyondViewport: true,
    });
    // Full chroma keeps small text crisp; the landing page images are re-encoded from this.
    const jpeg = await sharp(png).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
    await writeFile(path.join(OUT, `${slug}-${kind}.jpg`), jpeg);
    return height;
  } finally {
    await page.close();
  }
}

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] });
try {
  const desktop = await capture(browser, 'desktop', { width: 1440, height: 900, deviceScaleFactor: 1 });
  const mobile = await capture(browser, 'mobile', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  // Heights in CSS px.
  console.log(JSON.stringify({ slug, desktop, mobile }));
} finally {
  await browser.close();
}
