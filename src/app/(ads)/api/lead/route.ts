import { after, NextResponse } from 'next/server';
import { GENERAL_ENQUIRY, NEW_WEBSITE, SOFTWARE } from '../../_lp/data';

// Free demo requests, software development enquiries and general enquiries
// from the Google Ads landing page (/web-design).
//
// They are stored in the same Supabase table as the main site's contact form
// (contact_messages), so they show up in the same leads inbox. The table only
// has name / email / phone / message (+ source), so everything else the form
// collects (business name, what they need, business type, town, which ad they came from) is
// written into the message as plain labelled lines.
//
// Rule for this file: a request from a real person is never thrown away
// quietly. Anything that looks like a bot is still stored, with a warning on
// its first line, so Riley decides by eye.

export const maxDuration = 30;

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
// Optional. If set, every lead is also POSTed here as JSON, so a Slack,
// Discord, Zapier or Make webhook can ping Riley's phone the moment it lands.
const LEAD_WEBHOOK_URL = process.env.LEAD_WEBHOOK_URL;

const SOURCE = 'google-ads-lp';
const MAX_BODY_CHARS = 12_000;

const text = (v: unknown, max: number): string => {
  if (typeof v !== 'string') return '';
  // Collapse whitespace so nothing can fake extra labelled lines in the message.
  return v.replace(/\s+/g, ' ').trim().slice(0, max);
};

const ATTRIBUTION_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'landing',
  'referrer',
] as const;

// Small best-effort flood guard. Serverless instances come and go, so this is
// a speed bump, not a wall. A firewall rate limit on this path is the wall.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

/** Only this site's own form may post here: no other website, no plain HTML form. */
function fromThisSite(req: Request): boolean {
  if (!(req.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return false;
  // Every current browser says where a request came from.
  const site = req.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  // Older browsers: compare the page's address with ours.
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function insertLead(row: Record<string, unknown>): Promise<Response> {
  return fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY as string,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(6_000),
  });
}

/** Store the lead. Returns false, having logged why, if it could not be stored. */
async function store(row: Record<string, unknown>): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('Lead form: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY not configured');
    return false;
  }
  try {
    // Tag the lead with where it came from. If the table or its insert policy
    // does not take that value, fall back to the exact shape the main contact
    // form already uses, which is known to work.
    let res = await insertLead({ ...row, source: SOURCE });
    if (!res.ok && res.status >= 400 && res.status < 500) {
      res = await insertLead(row);
    }
    if (res.ok) return true;
    // Log the reason only. The full error body can repeat the visitor's details.
    const detail = (await res.json().catch(() => null)) as {
      code?: string;
      message?: string;
    } | null;
    console.error(`Lead form: database answered HTTP ${res.status}`, detail?.code ?? '', detail?.message ?? '');
    return false;
  } catch (err) {
    console.error('Lead form: failed to reach the database:', err instanceof Error ? err.message : 'unknown error');
    return false;
  }
}

/** Ping the phone alert. True only when the webhook confirmed it took the message. */
async function notify(payload: Record<string, unknown>): Promise<boolean> {
  if (!LEAD_WEBHOOK_URL) return false;
  try {
    const res = await fetch(LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) console.error(`Lead form: alert webhook answered HTTP ${res.status}. Check LEAD_WEBHOOK_URL.`);
    return res.ok;
  } catch (err) {
    console.error('Lead form: alert webhook failed:', err instanceof Error ? err.message : 'unknown error');
    return false;
  }
}

export async function POST(req: Request) {
  if (!fromThisSite(req)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }

  const raw = await req.text().catch(() => '');
  if (!raw || raw.length > MAX_BODY_CHARS) {
    return NextResponse.json({ error: 'Invalid request' }, { status: raw ? 413 : 400 });
  }
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  // The form has a hidden field people never see, and it reports how long it
  // was open. A filled field or an instant send looks like a bot.
  const elapsed = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0;
  const doubt = text(body.lp_ref, 200)
    ? 'the hidden field was filled in'
    : elapsed < 2500
      ? 'it was sent in under 2.5 seconds'
      : '';

  const company = text(body.company, 120);
  const name = text(body.name, 120);
  const email = text(body.email, 320);
  const phoneRaw = text(body.phone, 40);
  const phoneDigits = phoneRaw.replace(/\D/g, '');
  const need = text(body.need, 80);
  const business = text(body.business, 80);
  const town = text(body.town, 80);
  const page = text(body.page, 200);
  // The message keeps its line breaks, indented so it can never pass for one of the labelled lines.
  const notes =
    typeof body.notes === 'string'
      ? body.notes
          .replace(/\r\n?/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
          .slice(0, 2000)
          .replace(/\n/g, '\n  ')
      : '';

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Add your name so I know who to ask for.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'That email looks off. Check it and try again.';
  if (!phoneDigits) errors.phone = 'Add your phone number so I can call you back.';
  else if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = 'That number doesn’t look right. Check it and try again.';
  }
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: 'Missing or invalid fields', fields: errors }, { status: 400 });
  }

  const attribution: Record<string, string> = {};
  if (body.attribution && typeof body.attribution === 'object') {
    for (const key of ATTRIBUTION_KEYS) {
      const v = text((body.attribution as Record<string, unknown>)[key], 300);
      if (v) attribution[key] = v;
    }
  }

  // What the lead asked for, in the words the inbox and the phone alert use.
  const kind =
    need === NEW_WEBSITE
      ? 'free demo request'
      : need === SOFTWARE
        ? 'software development enquiry'
        : need === GENERAL_ENQUIRY
          ? 'general enquiry'
          : 'enquiry';

  const message = [
    ...(doubt ? [`CHECK FIRST, THIS MAY BE SPAM: ${doubt}.`, ''] : []),
    `${kind[0].toUpperCase()}${kind.slice(1)} (Google Ads landing page)`,
    ...(company ? [`Business name: ${company}`] : []),
    ...(need ? [`Needs: ${need}`] : []),
    ...(business ? [`Business type: ${business}`] : []),
    ...(town ? [`Searching in: ${town}`] : []),
    ...(notes ? [`Message: ${notes}`] : []),
    '',
    ...(page ? [`Page: ${page}`] : []),
    ...Object.entries(attribution).map(([k, v]) => `${k}: ${v}`),
  ]
    .join('\n')
    .trim()
    .slice(0, 5000);

  // Local testing only: lets the form be exercised end to end without putting
  // a fake lead in the real inbox. Ignored in production.
  if (process.env.NODE_ENV !== 'production' && body.test === true) {
    console.log('[lead] test submission, not stored\n' + message);
    return NextResponse.json({ ok: true, test: true, flagged: Boolean(doubt) });
  }

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const summary = [
    `New ${kind}: ${name}${company ? ` (${company})` : ''}`,
    phoneRaw,
    `${email}.`,
    [need, business && `(${business})`].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ');
  const alert = {
    company,
    name,
    phone: phoneRaw,
    email,
    need,
    business,
    town,
    notes,
    page,
    attribution,
  };

  const stored = await store({ name, email, phone: phoneRaw, message });

  if (!stored) {
    // The database would not take it. Last resort for a real request: send
    // the whole thing to the phone alert, and only say "sent" if that landed.
    const headline = `NOT SAVED TO THE INBOX, reply from this message. ${summary}`;
    const delivered = doubt ? false : await notify({ text: headline, content: headline, ...alert });
    if (!delivered) {
      return NextResponse.json({ error: 'Failed to send' }, { status: 502 });
    }
    return NextResponse.json({ ok: true, flagged: false });
  }

  // The lead is safe. The phone alert goes out after the visitor has their
  // answer, so a slow or broken webhook never keeps them waiting.
  if (!doubt && LEAD_WEBHOOK_URL) {
    after(async () => {
      await notify({ text: summary, content: summary, ...alert });
    });
  }

  return NextResponse.json({ ok: true, flagged: Boolean(doubt) });
}
