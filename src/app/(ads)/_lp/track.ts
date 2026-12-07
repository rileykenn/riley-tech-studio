// Measurement for the ads landing page. Everything here is safe to call when
// no tag is installed: with no IDs configured, events simply go nowhere.
//
// To switch it on, set these in Vercel (Project > Settings > Environment Variables):
//   NEXT_PUBLIC_GOOGLE_ADS_ID          e.g. AW-123456789   (the Google Ads tag)
//   NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL  conversion label for "quote form sent"
//   NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL  conversion label for "tapped the phone number or the text link"
//   NEXT_PUBLIC_GA4_ID                 e.g. G-XXXXXXX      (optional, Google Analytics)
import { track as vercelTrack } from '@vercel/analytics';

// The Google tag from the Google Ads account (Tools > Google tag). Not a secret:
// it is in every page's source anyway. An env var can replace it.
export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || 'GTM-T33TSZ42';
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '';
export const ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL ?? '';
export const ADS_CALL_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_CALL_LABEL ?? '';
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? '';

type Gtag = (...args: unknown[]) => void;
type TaggedWindow = Window & { gtag?: Gtag };

type Params = Record<string, string | number | boolean>;

function gtag(...args: unknown[]) {
  if (typeof window === 'undefined') return;
  try {
    (window as TaggedWindow).gtag?.(...args);
  } catch {
    // a tag, or an extension standing in for one, must never break the page
  }
}

/** A plain interaction event (quote opened, step reached, and so on). */
export function trackEvent(name: string, params: Params = {}) {
  gtag('event', name, params);
  try {
    vercelTrack(name, params);
  } catch {
    // analytics must never break the page
  }
}

/**
 * The visitor tapped the phone number or the text link. Both count as the
 * same Google Ads conversion (name it "Call or text tap" there): either way
 * they chose to contact Riley directly instead of using the form.
 */
export function trackContactClick(kind: 'call' | 'text', where: string) {
  trackEvent(kind === 'call' ? 'lp_call_click' : 'lp_text_click', { where });
  if (ADS_ID && ADS_CALL_LABEL) {
    gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_CALL_LABEL}` });
  }
}

/** The quote form was stored successfully. This is the main conversion. */
export function trackLead(details: { email: string; phone: string; need: string; business: string; town: string }) {
  // Lets Google match the conversion to the click even when cookies are blocked
  // (enhanced conversions). gtag hashes these in the browser before sending.
  // The phone only goes when it is a full Australian number (+61 and 9 digits):
  // a 1300 or 1800 number, or one typed without its area code, can't be written
  // that way, so it is left out rather than sent wrong.
  const user: Record<string, string> = { email: details.email.trim().toLowerCase() };
  const digits = details.phone.replace(/\D/g, '');
  const national =
    digits.length === 11 && digits.startsWith('61') ? digits.slice(2) : digits.length === 10 && digits.startsWith('0') ? digits.slice(1) : '';
  if (/^[23478]\d{8}$/.test(national)) user.phone_number = `+61${national}`;
  gtag('set', 'user_data', user);

  trackEvent('generate_lead', { need: details.need, business: details.business, town: details.town });
  if (ADS_ID && ADS_LEAD_LABEL) {
    gtag('event', 'conversion', { send_to: `${ADS_ID}/${ADS_LEAD_LABEL}` });
  }
}

// ---------------------------------------------------------------- attribution
// Which ad, keyword and campaign the visitor arrived from. Kept in the browser
// and sent with the quote request so each lead can be traced back to its click.

const STORE_KEY = 'rts_lp_attribution';
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;
const CLICK_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'gad_source',
  'gad_campaignid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
] as const;

export type Attribution = Partial<Record<(typeof CLICK_KEYS)[number] | 'landing' | 'referrer', string>>;

export function readAttribution(): Attribution {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return {};
    const { ts, ...rest } = JSON.parse(raw) as Attribution & { ts?: number };
    if (!ts || Date.now() - ts > MAX_AGE_MS) {
      // Too old to count, so it isn't kept either.
      window.localStorage.removeItem(STORE_KEY);
      return {};
    }
    return rest;
  } catch {
    return {};
  }
}

/**
 * Call once on page load. Only an ad click (or a tagged link) is kept, and a
 * fresh one replaces whatever was stored before. Nothing is kept for anyone
 * else, the home page's visitors included: the privacy page says the browser
 * only keeps the click details.
 */
export function captureAttribution() {
  try {
    readAttribution(); // clears an old entry that has run out
    const query = new URLSearchParams(window.location.search);
    const fromUrl: Attribution = {};
    for (const key of CLICK_KEYS) {
      const value = query.get(key);
      if (value) fromUrl[key] = value.slice(0, 300);
    }
    if (Object.keys(fromUrl).length === 0) return;
    const next = {
      ...fromUrl,
      landing: window.location.pathname,
      referrer: document.referrer.slice(0, 300),
      ts: Date.now(),
    };
    window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    // private mode or storage disabled: the lead still sends, just without this
  }
}
