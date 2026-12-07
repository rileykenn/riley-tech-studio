'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  ArrowCounterClockwise,
  CaretDown,
  CheckCircle,
  Clock,
  CursorClick,
  DeviceMobile,
  FileText,
  HandGrabbing,
  ImageSquare,
  LinkSimple,
  List,
  LockSimple,
  MapPin,
  Monitor,
  Plus,
  TextAlignLeft,
  TextB,
  TextHOne,
  TextItalic,
} from '@phosphor-icons/react';

// The moving parts of "Make changes. Anytime.": the headline that
// types itself out, and a small site editor that builds a page in front of the
// visitor. Both are served finished. They only rewind and play if the visitor
// is happy for things to move and has not scrolled to them yet, so nobody ever
// sees something vanish in front of them. Styles: cms.css.

// ----------------------------------------------------------------- helpers

const REDUCED = '(prefers-reduced-motion: reduce)';

/** True unless the visitor asked for less motion. */
function motionAllowed() {
  return !window.matchMedia(REDUCED).matches;
}

/** Calls back whenever that setting changes. */
function watchMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function onScreen(el: Element) {
  const box = el.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

/** Waits, unless the run is called off first. */
function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const stop = () => {
      window.clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve();
    }, ms);
    signal.addEventListener('abort', stop, { once: true });
  });
}

/** Gets an overlay ready for typing: the words so far (none yet), then a caret. */
function prepareOverlay(overlay: HTMLElement) {
  const typed = document.createElement('span');
  const caret = document.createElement('span');
  caret.className = 'cms-caret';
  overlay.replaceChildren(typed, caret);
  return typed;
}

/** Types words out a letter at a time, at a person's slightly uneven pace. `pace` is the average gap in ms. */
async function typeOut(typed: HTMLElement, words: string, pace: number, signal: AbortSignal) {
  for (let i = 1; i <= words.length; i++) {
    typed.textContent = words.slice(0, i);
    if (i === words.length) return;
    const key = words[i - 1];
    let gap = pace * (0.55 + Math.random() * 0.9);
    if (key === ',' || key === '.' || key === '\n') gap += pace * 2.4;
    else if (key === ' ' && Math.random() < 0.45) gap += pace * 1.3;
    await sleep(gap, signal);
  }
}

// --------------------------------------------------------------- headline

/**
 * The typed copy of the headline's first words. The real words stay in the
 * heading the whole time (see ContentSection.tsx), invisible while this draws
 * them letter by letter on top, so the heading never changes size and screen
 * readers always get the whole sentence.
 */
export function EditorTyping({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = ref.current;
    const title = overlay?.closest<HTMLElement>('h2');
    if (!overlay || !title || !motionAllowed() || onScreen(title)) return;

    // Out of sight for now: empty the box, ready to type once it is scrolled to.
    title.dataset.type = 'pre';
    const typed = prepareOverlay(overlay);
    const controller = new AbortController();
    const { signal } = controller;
    let wait = 0;

    const run = async () => {
      title.dataset.type = 'typing';
      await typeOut(typed, text, 78, signal);
      title.dataset.type = 'typed';
      await sleep(380, signal);
      title.dataset.type = 'land';
      await sleep(900, signal);
      settle();
    };

    // Starts once the heading is on screen, clear of the bottom edge, and stays
    // there for a moment, so a jump link or a quick flick that only passes it
    // does not use up its one play. (Not a threshold of exactly 1: with
    // fractional sizes the ratio can stop just short.)
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[entries.length - 1].intersectionRatio < 0.9) {
          window.clearTimeout(wait);
          wait = 0;
        } else if (!wait) {
          wait = window.setTimeout(() => {
            observer.disconnect();
            run().catch(() => {});
          }, 300);
        }
      },
      { threshold: 0.9, rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(title);

    // Back to the finished heading, the way the page was served.
    const settle = () => {
      controller.abort();
      window.clearTimeout(wait);
      observer.disconnect();
      delete title.dataset.type;
      overlay.replaceChildren();
    };

    const stopWatching = watchMotion(() => {
      if (!motionAllowed()) settle();
    });
    return () => {
      stopWatching();
      settle();
    };
  }, [text]);

  return <span ref={ref} className="cms-htyped" aria-hidden="true" />;
}

// ----------------------------------------------------------------- editor

const COPY = {
  heading: 'Summer hours\nare here',
  text: 'Open 7 days, 6am to 3pm',
  button: 'Call us',
};

const TILES = [
  { id: 'heading', label: 'Heading', Icon: TextHOne },
  { id: 'text', label: 'Text', Icon: TextAlignLeft },
  { id: 'photo', label: 'Photo', Icon: ImageSquare },
  { id: 'button', label: 'Button', Icon: CursorClick },
  { id: 'hours', label: 'Hours', Icon: Clock },
  { id: 'map', label: 'Map', Icon: MapPin },
] as const;

type Built = 'heading' | 'text' | 'photo' | 'button';

/** The build, in order: each block is dragged from the panel onto the page, then filled in. */
const STEPS: { block: Built; words?: string; pace?: number }[] = [
  { block: 'heading', words: COPY.heading, pace: 50 },
  { block: 'text', words: COPY.text, pace: 38 },
  { block: 'photo' },
  { block: 'button', words: COPY.button, pace: 58 },
];

type Point = { x: number; y: number };

/**
 * Moves the pointer along a gentle curve, the way a hand moves a mouse.
 * Points are measured from the demo's top left; `rest` is where the pointer
 * sits when nothing is moving it, so every move is an offset from there.
 */
function glide(pointer: HTMLElement, from: Point, to: Point, rest: Point, duration: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const bend = Math.min(44, length * 0.16);
  const cx = (from.x + to.x) / 2 + (dy / length) * bend;
  const cy = (from.y + to.y) / 2 - (dx / length) * bend;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * cx + t * t * to.x;
    const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * cy + t * t * to.y;
    frames.push({ transform: `translate(${(x - rest.x).toFixed(1)}px, ${(y - rest.y).toFixed(1)}px)` });
  }
  return pointer.animate(frames, { duration, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'forwards' });
}

/** The blue box an editor draws round the block you have picked: corner handles and the block's name. */
function Selected({ name, format = false }: { name: string; format?: boolean }) {
  return (
    <span className="cms-sel">
      <i />
      <i />
      <i />
      <i />
      <b>{name}</b>
      {format && (
        <span className="cms-fmt">
          <span>
            <TextB size={14} weight="bold" />
          </span>
          <span>
            <TextItalic size={14} weight="bold" />
          </span>
          <span>
            <LinkSimple size={14} weight="bold" />
          </span>
        </span>
      )}
    </span>
  );
}

/** Words that can type themselves in: the real words hold the space, the overlay draws the typing on top. */
function Typable({ words }: { words: string }) {
  return (
    <>
      <span className="cms-tw-real">{words}</span>
      <span className="cms-tw-typed" />
    </>
  );
}

/** The photo block's picture: morning sun over the water, and a coffee. Drawn, so it is nobody's real photo. */
function Scene() {
  return (
    <svg viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id="cms-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffcf9c" />
          <stop offset="1" stopColor="#fff0dc" />
        </linearGradient>
        <linearGradient id="cms-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b8189" />
          <stop offset="1" stopColor="#14525a" />
        </linearGradient>
      </defs>
      <rect width="480" height="320" fill="url(#cms-sky)" />
      <circle cx="318" cy="178" r="88" fill="#ffc48a" opacity="0.5" />
      <circle cx="318" cy="178" r="56" fill="#ff8c4a" />
      <path d="M0 168 C48 150 104 146 160 159 C190 166 214 177 238 190 L0 190 Z" fill="#2c6662" />
      <rect y="188" width="480" height="132" fill="url(#cms-sea)" />
      <g fill="#ffb27d">
        <rect x="268" y="198" width="100" height="5" rx="2.5" opacity="0.9" />
        <rect x="282" y="212" width="72" height="4" rx="2" opacity="0.75" />
        <rect x="294" y="225" width="48" height="4" rx="2" opacity="0.6" />
        <rect x="304" y="238" width="28" height="3" rx="1.5" opacity="0.5" />
      </g>
      <g stroke="#a3dad3" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.45">
        <path d="M40 214 q10 -5 20 0 t20 0" />
        <path d="M150 238 q10 -5 20 0 t20 0" />
        <path d="M398 222 q10 -5 20 0 t20 0" />
      </g>
      <rect y="262" width="480" height="58" fill="#e6bf8a" />
      <rect y="262" width="480" height="5" fill="#f2d4a6" />
      <ellipse cx="132" cy="266" rx="50" ry="8" fill="#fbf3e8" />
      <path d="M164 231 a13 13 0 0 1 0 24" stroke="#fdf8f1" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M98 222 h68 l-6 34 a10 10 0 0 1 -10 8 h-36 a10 10 0 0 1 -10 -8 z" fill="#fdf8f1" />
      <ellipse cx="132" cy="222" rx="34" ry="6.5" fill="#6f4327" />
      <g stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.85">
        <path d="M121 207 c-8 -10 8 -14 0 -26" />
        <path d="M141 205 c-8 -10 8 -14 0 -26" />
      </g>
      <g stroke="#12312e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.5">
        <path d="M204 98 l7 6 l7 -6" />
        <path d="M228 84 l5 4.5 l5 -4.5" />
      </g>
    </svg>
  );
}

// The Replay button only shows where the demo can really play: never in the
// server's copy, nor for anyone who asked for less motion.
const motionStore = {
  subscribe: (onChange: () => void) => watchMotion(onChange),
  get: () => motionAllowed(),
  getServer: () => false,
};

/**
 * A small site editor, drawn in HTML: blocks on the left, the page in the
 * middle, Publish at the top. The first time it scrolls into view, a pointer
 * drags blocks onto an empty page, types the words in and publishes.
 * It is a picture, so it is hidden from screen readers and has nothing to
 * click; a sentence says what it shows, and Replay sits outside it.
 */
export function EditorDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<(() => void) | null>(null);
  const canPlay = useSyncExternalStore(motionStore.subscribe, motionStore.get, motionStore.getServer);

  useEffect(() => {
    const root = rootRef.current;
    const pointer = root?.querySelector<HTMLElement>('.cms-pointer');
    const app = root?.querySelector<HTMLElement>('.cms-app');
    const blocks = root?.querySelector<HTMLElement>('.cms-blocks');
    const canvas = root?.querySelector<HTMLElement>('.cms-canvas');
    const publish = root?.querySelector<HTMLElement>('.cms-publish');
    if (!root || !pointer || !app || !blocks || !canvas || !publish) return;
    const slots = [...root.querySelectorAll<HTMLElement>('.cms-slot')];
    const slot = (id: Built) => root.querySelector<HTMLElement>(`.cms-slot[data-slot="${id}"]`);
    const tile = (id: Built) => root.querySelector<HTMLElement>(`.cms-tile[data-block="${id}"]`);

    let controller: AbortController | null = null;
    let observer: IntersectionObserver | null = null;
    let wait = 0;
    let runWidth = 0;
    const animations: Animation[] = [];

    // Straight to the finished, published editor: the state the page was served in.
    const settle = () => {
      controller?.abort();
      controller = null;
      window.clearTimeout(wait);
      wait = 0;
      observer?.disconnect();
      observer = null;
      animations.splice(0).forEach((a) => a.cancel());
      for (const key of ['phase', 'empty', 'pub', 'toast', 'replay']) delete root.dataset[key];
      for (const key of ['ghost', 'drop', 'press']) delete pointer.dataset[key];
      for (const s of slots) {
        delete s.dataset.s;
        delete s.dataset.sel;
        delete s.dataset.typing;
      }
      root.querySelectorAll<HTMLElement>('[data-held]').forEach((t) => delete t.dataset.held);
      root.querySelectorAll('.cms-tw-typed').forEach((o) => o.replaceChildren());
    };

    // The empty page the build starts from.
    const clear = () => {
      root.dataset.phase = 'pre';
      root.dataset.empty = '';
      root.dataset.pub = 'draft';
      for (const s of slots) s.dataset.s = 'empty';
    };

    const play = async (signal: AbortSignal, delay: number) => {
      await sleep(delay, signal);
      const later = (fn: () => void, ms: number) => {
        const timer = window.setTimeout(fn, ms);
        signal.addEventListener('abort', () => window.clearTimeout(timer), { once: true });
      };
      // Every target is measured from the page as it is laid out right now,
      // so the same moves work on a phone and a wide screen.
      const rest = { x: pointer.offsetLeft, y: pointer.offsetTop };
      const at = (el: Element, fx: number, fy: number): Point => {
        const box = root.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left + r.width * fx, y: r.top - box.top + r.height * fy };
      };
      // On a phone the page spans the editor, so a spot near its right edge
      // would push the pointer's name tag out past the frame. Keep it inside.
      const inside = (p: Point): Point => ({ x: Math.min(p.x, root.clientWidth - 56), y: p.y });
      let here = inside(at(canvas, 0.92, 0.9));
      const moveTo = (to: Point, duration: number) => {
        const move = glide(pointer, here, to, rest, duration);
        animations.push(move);
        here = to;
        return move.finished;
      };

      runWidth = root.clientWidth;
      root.dataset.phase = 'run';
      animations.push(
        pointer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' }),
        glide(pointer, here, here, rest, 0),
      );

      for (const [n, step] of STEPS.entries()) {
        const from = tile(step.block);
        const into = slot(step.block);
        if (!from || !into) continue;

        // Reach for the block in the panel and pick it up.
        await moveTo(at(from, 0.42, 0.55), n === 0 ? 700 : 540);
        pointer.dataset.press = '';
        from.dataset.held = '';
        await sleep(90, signal);
        pointer.dataset.ghost = step.block;
        await sleep(110, signal);

        // Drag it onto the page. The spot it will land in lights up on the way.
        const drag = moveTo(at(into, step.block === 'photo' ? 0.5 : 0.3, 0.5), 640);
        await sleep(330, signal);
        into.dataset.s = 'over';
        await drag;
        await sleep(60, signal);

        // Let go: it snaps into place, already picked, ready to fill in.
        delete pointer.dataset.press;
        delete from.dataset.held;
        pointer.dataset.drop = '';
        for (const s of slots) delete s.dataset.sel;
        into.dataset.sel = '';
        into.dataset.s = 'in';
        delete root.dataset.empty;
        const overlay = into.querySelector<HTMLElement>('.cms-tw-typed');
        const typed = overlay ? prepareOverlay(overlay) : null;
        await sleep(150, signal);
        delete pointer.dataset.ghost;
        delete pointer.dataset.drop;

        if (typed && step.words) {
          // Out of the way of the words, then type them in.
          void moveTo(inside(at(into, 0.96, 1.22)), 480);
          await sleep(110, signal);
          into.dataset.typing = '';
          await typeOut(typed, step.words, step.pace ?? 56, signal);
          delete into.dataset.typing;
          await sleep(140, signal);
          into.dataset.s = 'done';
          overlay?.replaceChildren();
        } else {
          // The photo loads in while the pointer moves on to the next block.
          later(() => (into.dataset.s = 'load'), 120);
          later(() => (into.dataset.s = 'done'), 900);
        }
      }

      // Publish: the button works, the page goes live, a note says so.
      await moveTo(at(publish, 0.46, 0.6), 680);
      pointer.dataset.press = '';
      await sleep(120, signal);
      delete pointer.dataset.press;
      root.dataset.pub = 'busy';
      await sleep(780, signal);
      root.dataset.pub = 'done';
      root.dataset.toast = '';
      await sleep(260, signal);
      void moveTo(rest, 1100);
      await sleep(1500, signal);
      delete root.dataset.pub;
      await sleep(1100, signal);
      delete root.dataset.toast;
      await sleep(400, signal);
      settle();
    };

    const start = (delay: number) => {
      controller = new AbortController();
      play(controller.signal, delay).catch(() => {});
    };

    replayRef.current = () => {
      if (!motionAllowed()) return;
      settle();
      root.dataset.replay = '';
      clear();
      start(450);
    };

    // Already on screen when the page wakes up: leave it finished rather than
    // empty it in front of the visitor. Otherwise empty it now, out of sight,
    // and build it once the visitor can follow it from the first move: with a
    // good part of the editor in view (nearly half, on a desktop) and, on
    // phones, where the blocks sit under the page, once that strip is in view
    // too. The window's bottom tenth does not count: the call bar covers it on phones.
    if (motionAllowed() && !onScreen(app)) {
      clear();
      const seen = new Map<Element, number>();
      const ready = () =>
        (seen.get(app) ?? 0) >= 0.3 && (blocks.offsetTop <= canvas.offsetTop || (seen.get(blocks) ?? 0) >= 0.9);
      // Then a short wait, which goes on for as long as the page is still
      // sweeping past (the editor moved more than 200px since the last look),
      // so a jump link or a quick flick that only passes by does not use up
      // its one play. A visitor scrolling at a reading pace sets it off.
      let from = 0;
      const arm = () => {
        from = app.getBoundingClientRect().top;
        wait = window.setTimeout(() => {
          if (Math.abs(app.getBoundingClientRect().top - from) > 200) {
            arm();
            return;
          }
          observer?.disconnect();
          observer = null;
          start(0);
        }, 300);
      };
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) seen.set(e.target, e.intersectionRatio);
          if (!ready()) {
            window.clearTimeout(wait);
            wait = 0;
          } else if (!wait) {
            arm();
          }
        },
        { threshold: [0.3, 0.9], rootMargin: '0px 0px -10% 0px' },
      );
      observer.observe(app);
      observer.observe(blocks);
    }

    // Less motion asked for, or the window changed width mid-build: skip to the end.
    const stopWatching = watchMotion(() => {
      if (!motionAllowed()) settle();
    });
    const resize = new ResizeObserver(() => {
      if (root.dataset.phase === 'run' && Math.abs(root.clientWidth - runWidth) > 1) settle();
    });
    resize.observe(root);

    return () => {
      stopWatching();
      resize.disconnect();
      settle();
      replayRef.current = null;
    };
  }, []);

  return (
    <div ref={rootRef} className="cms-demo mt-9 lg:mt-12">
      <p className="sr-only">
        A short demo of the editor: blocks are dragged onto a page, the words are typed in, and the changes are
        published.
      </p>

      <div className="browser cms-app" aria-hidden="true">
        <div className="browser-bar">
          <i />
          <i />
          <i />
          <span className="browser-url">
            <LockSimple size={11} weight="fill" />
            <span>yourbusiness.com.au/edit</span>
          </span>
        </div>

        <div className="cms-tools">
          <span className="cms-page">
            <FileText size={16} />
            Home
            <CaretDown size={11} weight="bold" />
          </span>
          <span className="cms-views">
            <span className="cms-view-desk">
              <Monitor size={16} />
            </span>
            <span className="cms-view-phone">
              <DeviceMobile size={16} />
            </span>
          </span>
          <span className="cms-status">
            <i />
            <span className="cms-stack">
              <span className="cms-live">Live</span>
              <span className="cms-draft">Draft</span>
            </span>
          </span>
          <span className="cms-publish">
            <span className="cms-stack">
              <span className="cms-pub-rest">Publish</span>
              <span className="cms-pub-busy">Publishing</span>
              <span className="cms-pub-done">Published</span>
            </span>
          </span>
        </div>

        <div className="cms-body">
          <div className="cms-blocks">
            <p className="cms-blocks-title">Add a block</p>
            <ul className="cms-tiles">
              {TILES.map(({ id, label, Icon }) => (
                <li key={id} className="cms-tile" data-block={id}>
                  <Icon size={22} />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <p className="cms-blocks-hint">
              <HandGrabbing size={16} />
              Drag a block onto your page
            </p>
          </div>

          <div className="cms-canvas">
            <p className="cms-frame">
              Home<span className="cms-frame-desk"> · Desktop</span>
              <span className="cms-frame-phone"> · Phone</span>
            </p>
            <div className="cms-site">
              <div className="cms-site-nav">
                <span className="cms-site-logo">
                  <i />
                  Your Business
                </span>
                <span className="cms-site-links">
                  <span>Menu</span>
                  <span>Hours</span>
                  <span>Find us</span>
                </span>
                <List className="cms-site-menu" size={18} weight="bold" />
              </div>
              <div className="cms-site-hero">
                <p className="cms-site-hint">
                  <Plus size={18} weight="bold" />
                  Drop blocks here
                </p>
                <div className="cms-slot" data-slot="heading">
                  <div className="cms-blk">
                    <p className="cms-site-h cms-tw">
                      <Typable words={COPY.heading} />
                    </p>
                    <Selected name="Heading" format />
                  </div>
                </div>
                <div className="cms-slot" data-slot="text">
                  <div className="cms-blk">
                    <p className="cms-site-p cms-tw">
                      <Typable words={COPY.text} />
                    </p>
                    <Selected name="Text" format />
                  </div>
                </div>
                <div className="cms-slot" data-slot="button">
                  <div className="cms-blk">
                    <span className="cms-site-btn">
                      <span className="cms-tw">
                        <Typable words={COPY.button} />
                      </span>
                    </span>
                    <Selected name="Button" />
                  </div>
                </div>
                <div className="cms-slot" data-slot="photo">
                  <div className="cms-blk">
                    <div className="cms-photo">
                      <span className="cms-photo-wait">
                        <ImageSquare size={28} />
                      </span>
                      <Scene />
                    </div>
                    <Selected name="Photo" />
                  </div>
                </div>
              </div>
            </div>
            <p className="cms-toast">
              <CheckCircle size={18} weight="fill" />
              Published. Your changes are live.
            </p>
          </div>
        </div>
      </div>

      <div className="cms-pointer" aria-hidden="true">
        {TILES.slice(0, 4).map(({ id, label, Icon }) => (
          <span key={id} className="cms-ghost" data-g={id}>
            <Icon size={17} />
            {label}
          </span>
        ))}
        <svg className="cms-arrow" viewBox="0 0 18 24" width="18" height="24" focusable="false">
          <path
            d="M1.5 1.5 L1.5 18.6 L5.9 14.5 L8.9 21.6 L12 20.3 L9.1 13.3 L15 13.3 Z"
            fill="#0c0e0d"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        <span className="cms-you">You</span>
      </div>

      {canPlay && (
        <button
          type="button"
          className="cms-replay"
          title="Play the editor demo again"
          onClick={() => replayRef.current?.()}
        >
          <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
          <span className="sr-only">Play the editor demo again</span>
        </button>
      )}
    </div>
  );
}
