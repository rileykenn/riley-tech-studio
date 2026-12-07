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
    // The scripts print one line saying what went wrong. If one crashed instead, its
    // first error line is the reason; the lines after it are only the stack.
    const lines = (stderr || message || 'It failed.').split('\n').map((l) => l.trim()).filter(Boolean);
    const reason = lines.find((l) => /^[A-Za-z]*Error\b|^error:/i.test(l)) ?? lines[0] ?? 'It failed.';
    return { ok: false as const, error: reason.replace(/^[A-Za-z]*Error:\s*/, '') };
  }
}

// One job at a time: two saves, or a save during a capture, would read and write
// the same files at once. The dev server is one process, so a queue here is enough.
let queue: Promise<unknown> = Promise.resolve();
function oneAtATime<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

/**
 * Only this page may start a job. `next dev` listens on the local network, and any
 * other website open in the same browser could post here too.
 */
function fromThisPage(req: Request): boolean {
  const site = req.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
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
  if (!fromThisPage(req) || !(req.headers.get('content-type') ?? '').includes('application/json')) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || !isSlug(body.slug)) return NextResponse.json({ error: 'Unknown site' }, { status: 400 });
  const slug = body.slug;

  if (body.action === 'capture') {
    // The address comes from data.ts, never from the request.
    const res = await oneAtATime(() => script(['scripts/lp-capture.mjs', slug, CLIENTS[slug].url], 240_000));
    return res.ok ? NextResponse.json(res.result) : NextResponse.json({ error: res.error }, { status: 500 });
  }

  if (body.action === 'save') {
    const values = [body.tile, body.pageStart, body.pageEnd, body.phone];
    if (!values.every(isPx)) {
      return NextResponse.json({ error: 'Every setting must be a whole number of px.' }, { status: 400 });
    }
    const res = await oneAtATime(() => script(['scripts/lp-previews.mjs', '--set', slug, ...values.map(String)], 120_000));
    return res.ok ? NextResponse.json(res.result) : NextResponse.json({ error: res.error }, { status: 400 });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
