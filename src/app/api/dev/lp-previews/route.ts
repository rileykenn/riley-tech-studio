import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { NextResponse } from 'next/server';
import { CLIENTS, type ClientSlug } from '@/app/(ads)/_lp/data';

// Dev-only, for the landing page's preview settings page (/web-design/previews).
// GET hands back a client's full-page capture. POST takes new captures of a live
// site, or saves new settings: scripts/lp-previews.mjs checks them against the
// captures, rebuilds that client's images in public/lp and writes previews.json.
// 404 outside `npm run dev`.

const run = promisify(execFile);
const ROOT = process.cwd();
const CAPTURES = path.join(ROOT, 'lp-captures');

const isSlug = (v: unknown): v is ClientSlug => typeof v === 'string' && Object.hasOwn(CLIENTS, v);
const isPx = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 20000;
const notHere = () => NextResponse.json({ error: 'Not available' }, { status: 404 });

/** Runs one of the scripts in scripts/. Hands back the JSON it prints last, or the error it gave. */
async function script(args: string[], timeout: number) {
  try {
    const { stdout } = await run(process.execPath, args, { cwd: ROOT, timeout, maxBuffer: 1024 * 1024 });
    const last = stdout.trim().split('\n').pop() || '{}';
    return { ok: true as const, result: JSON.parse(last) as Record<string, unknown> };
  } catch (error) {
    const { stderr, message } = error as { stderr?: string; message?: string };
    const text = (stderr || message || 'It failed.').trim().split('\n').slice(-3).join(' ');
    return { ok: false as const, error: text };
  }
}

export async function GET(req: Request) {
  if (process.env.NODE_ENV !== 'development') return notHere();
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get('slug');
  const kind = searchParams.get('kind');
  if (!isSlug(slug) || (kind !== 'desktop' && kind !== 'mobile')) {
    return NextResponse.json({ error: 'Unknown capture' }, { status: 400 });
  }
  const file = path.join(CAPTURES, `${slug}-${kind}.jpg`);
  const info = await fs.stat(file).catch(() => null);
  if (!info) return NextResponse.json({ error: 'No capture yet' }, { status: 404 });
  // The browser keeps its copy and checks back each time: a new capture shows at
  // once, and an unchanged one (a few MB) is not sent again.
  const modified = new Date(Math.floor(info.mtimeMs / 1000) * 1000);
  const headers = { 'Last-Modified': modified.toUTCString(), 'Cache-Control': 'no-cache' };
  if (Date.parse(req.headers.get('if-modified-since') ?? '') >= modified.getTime()) {
    return new Response(null, { status: 304, headers });
  }
  const data = await fs.readFile(file);
  return new Response(new Uint8Array(data), { headers: { ...headers, 'Content-Type': 'image/jpeg' } });
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== 'development') return notHere();
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isSlug(body.slug)) return NextResponse.json({ error: 'Unknown site' }, { status: 400 });
  const slug = body.slug;

  if (body.action === 'capture') {
    // The address comes from data.ts, never from the request.
    const res = await script(['scripts/lp-capture.mjs', slug, CLIENTS[slug].url], 240_000);
    return res.ok ? NextResponse.json(res.result) : NextResponse.json({ error: res.error }, { status: 500 });
  }

  if (body.action === 'save') {
    const values = [body.tile, body.pageStart, body.pageEnd, body.phone];
    if (!values.every(isPx)) {
      return NextResponse.json({ error: 'Every setting must be a whole number of px.' }, { status: 400 });
    }
    const res = await script(['scripts/lp-previews.mjs', '--set', slug, ...values.map(String)], 120_000);
    return res.ok ? NextResponse.json(res.result) : NextResponse.json({ error: res.error }, { status: 400 });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
