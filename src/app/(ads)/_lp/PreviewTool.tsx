'use client';

/* eslint-disable @next/next/no-img-element -- full-page captures from the dev API, shown at exact sizes */

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { BrowserBar } from './bits';
import {
  CLIENT_ORDER,
  CLIENTS,
  pageHeightOf,
  PREVIEWS,
  scrollSeconds,
  siteDomain,
  type ClientSlug,
  type Preview,
} from './data';
import './preview-tool.css';

// Sizes in CSS px, the same as scripts/lp-previews.mjs: one desktop screen
// (the collage tile, and what the browser frame shows at once) and the phone screen.
const SCREEN = 900;
const PHONE_SCREEN = 844;
// How wide the two captures are drawn on this page.
const DESK_W = 300;
const PHONE_W = 180;
const DESK_SCALE = DESK_W / 1440;
const PHONE_SCALE = PHONE_W / 390;
// Dragging moves in steps of 10px, so the numbers stay tidy.
const SNAP = 10;

type Kind = 'desktop' | 'mobile';
type Heights = { desktop?: number; mobile?: number };
type Drag = 'tile' | 'band' | 'start' | 'end' | 'phone';
type Status = { tone: 'idle' | 'busy' | 'ok' | 'error'; text: string };

const FIELDS: { key: keyof Preview; label: string; hint: string; mark: 'tile' | 'band' | 'phone' }[] = [
  { key: 'tile', label: 'Collage tile', hint: 'Top of the screen shown in the hero collage.', mark: 'tile' },
  { key: 'pageStart', label: 'Scroll starts', hint: 'Where the showcase’s slow scroll begins.', mark: 'band' },
  { key: 'pageEnd', label: 'Scroll ends', hint: `Where it stops: ${SCREEN}px or more after the start.`, mark: 'band' },
  { key: 'phone', label: 'Phone screen', hint: 'Top of what the phone shows.', mark: 'phone' },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const snap = (v: number) => Math.round(v / SNAP) * SNAP;
const same = (a: Preview, b: Preview) =>
  a.tile === b.tile && a.pageStart === b.pageStart && a.pageEnd === b.pageEnd && a.phone === b.phone;

/** Keeps settings inside the captures, by the same rules scripts/lp-previews.mjs checks before it builds. */
function fit(p: Preview, h: Heights): Preview {
  const desk = h.desktop ?? Infinity;
  const pageEnd = clamp(Math.round(p.pageEnd), SCREEN, desk);
  return {
    tile: clamp(Math.round(p.tile), 0, desk - SCREEN),
    pageStart: clamp(Math.round(p.pageStart), 0, pageEnd - SCREEN),
    pageEnd,
    phone: clamp(Math.round(p.phone), 0, (h.mobile ?? Infinity) - PHONE_SCREEN),
  };
}

/** New settings after dragging one of the boxes `dy` px down the page (up when negative). */
function dragged(kind: Drag, from: Preview, dy: number, h: Heights): Preview {
  const desk = h.desktop ?? Infinity;
  const span = from.pageEnd - from.pageStart;
  switch (kind) {
    case 'tile':
      return fit({ ...from, tile: snap(from.tile + dy) }, h);
    case 'band': {
      // The whole scroll moves, keeping its length.
      const pageStart = clamp(snap(from.pageStart + dy), 0, desk - span);
      return fit({ ...from, pageStart, pageEnd: pageStart + span }, h);
    }
    case 'start':
      return fit({ ...from, pageStart: snap(from.pageStart + dy) }, h);
    case 'end':
      return fit({ ...from, pageEnd: clamp(snap(from.pageEnd + dy), from.pageStart + SCREEN, desk) }, h);
    case 'phone':
      return fit({ ...from, phone: snap(from.phone + dy) }, h);
  }
}

/** New settings after typing a number into one field. */
function typed(key: keyof Preview, n: number, from: Preview, h: Heights): Preview {
  const desk = h.desktop ?? Infinity;
  if (key === 'pageEnd') return fit({ ...from, pageEnd: clamp(n, from.pageStart + SCREEN, desk) }, h);
  if (key === 'pageStart') {
    // A start past the end takes the end along, keeping the same length.
    const span = from.pageEnd - from.pageStart;
    const pageEnd = n > from.pageEnd - SCREEN ? Math.min(desk, n + span) : from.pageEnd;
    return fit({ ...from, pageStart: n, pageEnd }, h);
  }
  return fit({ ...from, [key]: n }, h);
}

async function post(body: Record<string, unknown>) {
  try {
    const res = await fetch('/api/dev/lp-previews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return res.ok ? { ok: true as const } : { ok: false as const, error: data.error || `It failed (${res.status}).` };
  } catch {
    return { ok: false as const, error: 'The dev server didn’t answer. Is `npm run dev` still running?' };
  }
}

/**
 * The preview settings page (/web-design/previews, dev only). For each client:
 * the full desktop and phone captures with a box for each preview, the numbers,
 * and the landing page's showcase drawn from the current settings.
 */
export function PreviewTool() {
  const [slug, setSlug] = useState<ClientSlug>(CLIENT_ORDER[0]);
  const [saved, setSaved] = useState<Record<ClientSlug, Preview>>(PREVIEWS);
  const [drafts, setDrafts] = useState<Record<ClientSlug, Preview>>(PREVIEWS);
  const [heights, setHeights] = useState<Partial<Record<ClientSlug, Heights>>>({});
  const [missing, setMissing] = useState<Partial<Record<ClientSlug, boolean>>>({});
  // New captures that are not built into the landing page's pictures yet.
  const [unbuilt, setUnbuilt] = useState<Partial<Record<ClientSlug, boolean>>>({});
  // Bumped after a new capture, so the browser loads it instead of its old copy.
  const [version, setVersion] = useState<Partial<Record<ClientSlug, number>>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>({ tone: 'idle', text: '' });
  const [undo, setUndo] = useState<{ slug: ClientSlug; values: Preview } | null>(null);
  const drag = useRef<{ kind: Drag; y: number; scroll: number; from: Preview; box: HTMLDivElement | null } | null>(
    null,
  );
  const deskBox = useRef<HTMLDivElement>(null);
  const phoneBox = useRef<HTMLDivElement>(null);
  // The settings as they were when a number field got focus. Each keystroke is worked
  // out from these, so the half-typed numbers before the last digit change nothing.
  const typedFrom = useRef<Preview | null>(null);

  const c = CLIENTS[slug];
  const draft = drafts[slug];
  const h = heights[slug] ?? {};
  const ready = h.desktop !== undefined && h.mobile !== undefined && !missing[slug];
  const changed = (s: ClientSlug) => !same(drafts[s], saved[s]);
  const anyChanged = CLIENT_ORDER.some(changed);
  const anyUnbuilt = CLIENT_ORDER.some((s) => unbuilt[s]);
  const pageH = pageHeightOf(draft);
  const seconds = scrollSeconds(pageH);
  const src = (kind: Kind) => `/api/dev/lp-previews?slug=${slug}&kind=${kind}&v=${version[slug] ?? 0}`;

  // Leaving with unsaved settings, or new captures not built into the pictures yet, asks first.
  useEffect(() => {
    if (!anyChanged && !anyUnbuilt) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [anyChanged, anyUnbuilt]);

  const choose = (next: ClientSlug) => {
    if (next === slug) return;
    setSlug(next);
    if (!busy) setStatus({ tone: 'idle', text: '' });
  };

  /** Notes a loaded capture's height in CSS px, once, and keeps the settings inside it. */
  const note = (kind: Kind, img: HTMLImageElement) => {
    // The phone capture is taken at 2x.
    const value = kind === 'desktop' ? img.naturalHeight : Math.floor(img.naturalHeight / 2);
    if (!value || heights[slug]?.[kind] === value) return;
    const known = { ...heights[slug], [kind]: value };
    setHeights((all) => ({ ...all, [slug]: { ...all[slug], [kind]: value } }));
    setDrafts((all) => ({ ...all, [slug]: fit(all[slug], known) }));
  };

  /**
   * A capture can finish loading, or fail to, before the page is interactive, when
   * its load or error event is missed. A finished image with no width failed.
   */
  const seen = (img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    if (img.naturalWidth === 0) setMissing((all) => ({ ...all, [slug]: true }));
    else note(img.dataset.kind as Kind, img);
  };

  /** A capture finished loading: note it, and scroll its boxes into view. */
  const loaded = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const kind = e.currentTarget.dataset.kind as Kind;
    note(kind, e.currentTarget);
    const box = kind === 'desktop' ? deskBox.current : phoneBox.current;
    if (box) {
      const top = kind === 'desktop' ? Math.min(draft.tile, draft.pageStart) * DESK_SCALE : draft.phone * PHONE_SCALE;
      box.scrollTop = Math.max(0, top - 24);
    }
  };

  /** After typing a number, scrolls its capture to show the box it moved. */
  const reveal = (key: keyof Preview) => {
    const box = key === 'phone' ? phoneBox.current : deskBox.current;
    if (!box) return;
    const at = key === 'pageEnd' ? draft.pageEnd - SCREEN : draft[key];
    box.scrollTo({ top: Math.max(0, at * (key === 'phone' ? PHONE_SCALE : DESK_SCALE) - 60), behavior: 'smooth' });
  };

  /** Starts dragging the box named by the element's data-drag. */
  const begin = (e: React.PointerEvent<HTMLElement>) => {
    const kind = e.currentTarget.dataset.drag as Drag;
    // Nothing moves while a save or capture is running: its result would replace the edit.
    if (!ready || busy || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    // Finish any typing first, so the drag starts from the numbers as they now stand.
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = kind === 'phone' ? phoneBox.current : deskBox.current;
    drag.current = { kind, y: e.clientY, scroll: box?.scrollTop ?? 0, from: draft, box };
  };

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    // Scrolling the capture while dragging counts too.
    const px = e.clientY - d.y + ((d.box?.scrollTop ?? 0) - d.scroll);
    const dy = px / (d.kind === 'phone' ? PHONE_SCALE : DESK_SCALE);
    setDrafts((all) => ({ ...all, [slug]: dragged(d.kind, d.from, dy, h) }));
  };

  const end = () => {
    drag.current = null;
  };

  async function save(target: ClientSlug, values: Preview, after: string) {
    setBusy(true);
    setStatus({ tone: 'busy', text: `Saving ${CLIENTS[target].name} and rebuilding its pictures…` });
    const res = await post({ action: 'save', slug: target, ...values });
    setBusy(false);
    if (!res.ok) {
      setStatus({ tone: 'error', text: res.error });
      return;
    }
    setUndo({ slug: target, values: saved[target] });
    setSaved((all) => ({ ...all, [target]: values }));
    setDrafts((all) => ({ ...all, [target]: values }));
    setUnbuilt((all) => ({ ...all, [target]: false }));
    setStatus({ tone: 'ok', text: after });
  }

  async function recapture() {
    setBusy(true);
    setStatus({ tone: 'busy', text: `Taking new captures of ${siteDomain(c.url)}. This takes about a minute…` });
    const target = slug;
    const res = await post({ action: 'capture', slug: target });
    setBusy(false);
    if (!res.ok) {
      setStatus({ tone: 'error', text: res.error });
      return;
    }
    setMissing((all) => ({ ...all, [target]: false }));
    setHeights((all) => ({ ...all, [target]: {} }));
    setVersion((all) => ({ ...all, [target]: (all[target] ?? 0) + 1 }));
    setUnbuilt((all) => ({ ...all, [target]: true }));
    setStatus({
      tone: 'ok',
      text: 'New captures loaded. Check the boxes, then save to rebuild the landing page’s pictures from them.',
    });
  }

  // Always open once the captures are in: captures taken in an earlier visit can be
  // newer than the pictures, and saving is the only way to rebuild from them.
  const canSave = ready && !busy;

  return (
    <main className="pv">
      <header className="pv-head">
        <div>
          <p className="pv-kicker">Landing page tool, only while npm run dev is running</p>
          <h1 className="display pv-title">Preview settings</h1>
          <p className="pv-intro">
            Choose which part of each site the landing page shows. Drag the boxes on the captures or type the numbers
            (px down the page), then save. Saving rebuilds that site’s pictures in public/lp and writes previews.json.
          </p>
        </div>
        <a className="pv-open" href="/#work" target="_blank" rel="noopener">
          Open the landing page
          <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
        </a>
      </header>

      <nav className="pv-sites" aria-label="Sites">
        {CLIENT_ORDER.map((s) => (
          <button key={s} type="button" className="pv-site" aria-pressed={s === slug} onClick={() => choose(s)}>
            {CLIENTS[s].name}
            {(changed(s) || unbuilt[s]) && <i title="Not saved yet" />}
          </button>
        ))}
      </nav>

      <div className="pv-grid">
        <section className="pv-col" aria-labelledby="pv-desk">
          <h2 id="pv-desk">
            Desktop page <small>{h.desktop ? `1440 wide, ${h.desktop}px tall` : ''}</small>
          </h2>
          <div className="pv-scrollbox" ref={deskBox}>
            {missing[slug] ? (
              <p className="pv-empty">No capture of this site yet. Capture the live site to start.</p>
            ) : (
              <div className="pv-capture" style={{ width: DESK_W }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
                <img
                  key={src('desktop')}
                  src={src('desktop')}
                  width={DESK_W}
                  alt={`Full desktop page of ${siteDomain(c.url)}`}
                  draggable={false}
                  data-kind="desktop"
                  ref={seen}
                  onLoad={loaded}
                  onError={() => setMissing((all) => ({ ...all, [slug]: true }))}
                />
                {ready && (
                  <>
                    <div
                      className="pv-band"
                      aria-hidden="true"
                      style={{ top: draft.pageStart * DESK_SCALE, height: (draft.pageEnd - draft.pageStart) * DESK_SCALE }}
                      data-drag="band"
                      onPointerDown={begin}
                    >
                      <span className="pv-label">Scroll</span>
                      <span className="pv-handle pv-handle-top" data-drag="start" onPointerDown={begin} />
                      <span className="pv-handle pv-handle-bottom" data-drag="end" onPointerDown={begin} />
                    </div>
                    <div
                      className="pv-tile"
                      aria-hidden="true"
                      style={{ top: draft.tile * DESK_SCALE, height: SCREEN * DESK_SCALE }}
                    >
                      <span className="pv-tag" data-drag="tile" onPointerDown={begin}>
                        Tile
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="pv-col" aria-labelledby="pv-phone">
          <h2 id="pv-phone">
            Phone page <small>{h.mobile ? `${h.mobile}px` : ''}</small>
          </h2>
          <div className="pv-scrollbox" ref={phoneBox}>
            {missing[slug] ? null : (
              <div className="pv-capture" style={{ width: PHONE_W }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
                <img
                  key={src('mobile')}
                  src={src('mobile')}
                  width={PHONE_W}
                  alt={`Full phone page of ${siteDomain(c.url)}`}
                  draggable={false}
                  data-kind="mobile"
                  ref={seen}
                  onLoad={loaded}
                  onError={() => setMissing((all) => ({ ...all, [slug]: true }))}
                />
                {ready && (
                  <div
                    className="pv-phonebox"
                    aria-hidden="true"
                    style={{ top: draft.phone * PHONE_SCALE, height: PHONE_SCREEN * PHONE_SCALE }}
                    data-drag="phone"
                    onPointerDown={begin}
                  >
                    <span className="pv-label">Phone</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="pv-side" aria-label={`Settings for ${c.name}`}>
          <div className="pv-fields">
            {FIELDS.map((f) => (
              <PxField
                key={`${slug}-${f.key}`}
                label={f.label}
                hint={f.hint}
                mark={f.mark}
                value={draft[f.key]}
                disabled={!ready || busy}
                onStart={() => {
                  typedFrom.current = draft;
                }}
                onChange={(n) => {
                  const from = typedFrom.current;
                  setDrafts((all) => ({ ...all, [slug]: typed(f.key, n, from ?? all[slug], h) }));
                }}
                onDone={() => {
                  typedFrom.current = null;
                  reveal(f.key);
                }}
              />
            ))}
          </div>
          <p className="pv-facts">
            The scroll covers {(draft.pageEnd - draft.pageStart).toLocaleString('en-AU')}px of the page. One pass takes{' '}
            {seconds} seconds.
          </p>

          <div className="pv-actions">
            <button
              type="button"
              className="pv-btn pv-btn-main"
              disabled={!canSave}
              onClick={() => save(slug, draft, `Saved. The pictures for ${c.name} are rebuilt: reload the landing page to see them.`)}
            >
              Save and rebuild pictures
            </button>
            <button
              type="button"
              className="pv-btn"
              disabled={busy || !changed(slug)}
              onClick={() => setDrafts((all) => ({ ...all, [slug]: saved[slug] }))}
            >
              Reset
            </button>
            {undo && undo.slug === slug && (
              <button
                type="button"
                className="pv-btn"
                disabled={busy}
                onClick={() => save(undo.slug, undo.values, `Undone. ${c.name} is back to the settings before your last save.`)}
              >
                Undo last save
              </button>
            )}
            <button type="button" className="pv-btn" disabled={busy} onClick={recapture}>
              Capture the live site again
            </button>
          </div>
          <p className="pv-status" role="status" data-tone={status.tone}>
            {status.text}
          </p>

          <h2 className="pv-look-title">How it will look</h2>
          {ready ? (
            <>
              {/* The showcase's own frame and classes (Showcase.tsx), drawn from the full captures. */}
              <div className="stage pv-stage" style={{ backgroundColor: c.stage.bg, color: c.stage.fg }}>
                <div className="relative px-[4.5%] pb-[6%] pt-[4.5%] lg:px-[6%] lg:pb-[5.5%] lg:pt-[5.5%]">
                  <div className="browser w-full lg:w-[86%]">
                    <BrowserBar url={c.url} />
                    <div className="browser-view">
                      <img
                        className="pv-scroll"
                        src={src('desktop')}
                        alt=""
                        draggable={false}
                        style={
                          {
                            '--from': draft.pageStart,
                            '--to': draft.pageEnd - SCREEN,
                            '--dur': `${seconds}s`,
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </div>
                  <div className="phone absolute bottom-[3.5%] right-[3.5%] w-[27%] lg:bottom-[5%] lg:right-[5%] lg:w-[21%]">
                    <div className="pv-screen">
                      <img src={src('mobile')} alt="" draggable={false} style={{ '--top': draft.phone } as React.CSSProperties} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="pv-frames">
                <Frame label="Collage tile" src={src('desktop')} top={draft.tile} />
                <Frame label="Scroll start" src={src('desktop')} top={draft.pageStart} />
                <Frame label="Scroll end" src={src('desktop')} top={draft.pageEnd - SCREEN} />
              </div>
            </>
          ) : (
            <p className="pv-wait">{missing[slug] ? 'Needs a capture first.' : 'Loading the captures…'}</p>
          )}
        </section>
      </div>
    </main>
  );
}

/** One screen of the desktop page, 1440x900, from `top` px down. */
function Frame({ label, src, top }: { label: string; src: string; top: number }) {
  return (
    <figure className="pv-frame">
      <figcaption>
        {label} <span>{top}px</span>
      </figcaption>
      <div className="pv-crop">
        <img src={src} alt="" draggable={false} style={{ '--top': top } as React.CSSProperties} />
      </div>
    </figure>
  );
}

/** A px setting: follows drags, and takes typing without fighting it. */
function PxField({
  label,
  hint,
  mark,
  value,
  disabled,
  onStart,
  onChange,
  onDone,
}: {
  label: string;
  hint: string;
  mark: 'tile' | 'band' | 'phone';
  value: number;
  disabled: boolean;
  /** Typing is about to start. */
  onStart: () => void;
  onChange: (n: number) => void;
  /** Typing finished. */
  onDone: () => void;
}) {
  const id = useId();
  const [text, setText] = useState<string | null>(null);
  return (
    <div className="pv-field">
      <label htmlFor={id}>
        <span className={`pv-mark pv-mark-${mark}`} aria-hidden="true" />
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={SNAP}
        disabled={disabled}
        // While typing, the field shows what was typed; otherwise the setting itself.
        value={text ?? String(value)}
        onFocus={() => {
          setText(String(value));
          onStart();
        }}
        onChange={(e) => {
          setText(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value.trim() !== '' && Number.isFinite(n)) onChange(Math.round(n));
        }}
        onBlur={() => {
          setText(null);
          onDone();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        aria-describedby={`${id}-hint`}
      />
      <small id={`${id}-hint`}>{hint}</small>
    </div>
  );
}
