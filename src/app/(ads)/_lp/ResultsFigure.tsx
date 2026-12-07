'use client';

import { useEffect, useRef, useState } from 'react';

// One filled figure in "Doesn't just look good." (Transformation.tsx). It runs up
// from zero the first time it scrolls into view, then stays put. The server sends
// the real figure, and the figure only drops to zero just before it comes on
// screen, out of sight. So nothing moves, and the real figure shows, without
// JavaScript, for people who asked for reduced motion, when it is already on
// screen as the page loads, and in a capture of the whole page.

type Parts = { before: string; after: string; target: number; decimals: number; grouped: boolean };

/** A figure splits into what comes before the number, the number and what comes after: the number runs, the rest stays where it is. */
function split(value: string): Parts | null {
  const match = /\d[\d,]*(?:\.\d+)?/.exec(value);
  if (!match) return null;
  const digits = match[0];
  const target = Number(digits.replace(/,/g, ''));
  // A small number, like a place on Google, has nothing to count through, so it just shows.
  if (!Number.isFinite(target) || target < 10) return null;
  return {
    before: value.slice(0, match.index),
    after: value.slice(match.index + digits.length),
    target,
    decimals: digits.split('.')[1]?.length ?? 0,
    grouped: digits.includes(','),
  };
}

function format(parts: Parts, n: number): string {
  const number = n.toLocaleString('en-AU', {
    minimumFractionDigits: parts.decimals,
    maximumFractionDigits: parts.decimals,
    useGrouping: parts.grouped,
  });
  return parts.before + number + parts.after;
}

/** How long one run up takes, in milliseconds. */
const RUN_MS = 1300;

const keepStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const onScreen = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
};

/** Give it key={value} so a changed figure starts fresh. */
export function ResultsFigure({ value, className = '' }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // null shows the real figure. A number means it is running up and has got this far.
  const [count, setCount] = useState<number | null>(null);
  const parts = split(value);
  const shown = parts && count !== null ? format(parts, count) : value;

  useEffect(() => {
    const el = ref.current;
    const parts = split(value);
    if (!el || !parts || keepStill()) return;

    let stage: 'waiting' | 'ready' | 'finished' = 'waiting';
    let frame = 0;
    let timer = 0;
    const finish = () => {
      stage = 'finished';
      near.disconnect();
      seen.disconnect();
    };
    // Back to the real figure, wherever the run had got to.
    const settle = () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      setCount(null);
    };

    // Coming close, from above or below: drop to zero while still out of sight.
    // Already on screen (at load, or after a jump down the page), or less motion
    // asked for: show the real figure and leave it be.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (stage !== 'waiting' || !entry.isIntersecting) return;
        if (onScreen(el) || keepStill()) {
          finish();
          setCount(null);
          return;
        }
        stage = 'ready';
        setCount(0);
      },
      { rootMargin: '40% 0px' },
    );

    // Most of it in view: run up to the real figure.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
        const run = stage === 'ready';
        finish();
        if (!run) return;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / RUN_MS);
          // Pausing the moving pictures part way through settles it on the real figure.
          if (t === 1 || keepStill()) return settle();
          setCount(parts.target * (1 - (1 - t) ** 3));
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        // A browser that stops drawing frames part way (a tab sent to the
        // background, say) still ends on the real figure, never stuck at zero.
        timer = window.setTimeout(settle, RUN_MS + 400);
      },
      { threshold: 0.6 },
    );

    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [value]);

  // Nothing to run through (a place on Google, say): just the figure.
  if (!parts) return <p className={className}>{value}</p>;

  return (
    <p className={className}>
      {/* The real figure sits underneath, hidden: it holds the figure's place while the number runs, and it is what prints. */}
      <span ref={ref} className="res-run" aria-hidden="true">
        <span className="res-run-size">{value}</span>
        <span>{shown}</span>
      </span>
      <span className="sr-only">{value}</span>
    </p>
  );
}
