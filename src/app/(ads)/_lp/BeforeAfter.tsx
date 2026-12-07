'use client';

/* eslint-disable @next/next/no-img-element -- these are pre-sized WebP files with their own srcset, so there is nothing for the image optimiser to do */

import { useEffect, useRef, useState } from 'react';
import { ArrowsHorizontal } from '@phosphor-icons/react';
import { trackEvent } from './track';

// The picture is as wide as the page's content column, up to 1320px.
const SIZES = '(max-width: 1400px) 92vw, 1320px';

/**
 * The real before and after for Sussex Inlet Golf Club. A hidden range input
 * covers the picture, so dragging, tapping and the arrow keys all move the
 * divider without any custom pointer handling.
 */
export function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const used = useRef(false);
  const counted = useRef(false);
  const frame = useRef<HTMLDivElement>(null);

  // The first time the picture scrolls into view, the divider sweeps across
  // and back on its own, so it is obvious that it moves, and comes to rest
  // showing a little more of the new site. Any touch stops it, and it never
  // runs for people who have asked for reduced motion.
  useEffect(() => {
    const el = frame.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const stops = [50, 18, 82, 40];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now() + 350;
        const total = 2600;
        const tick = (now: number) => {
          if (used.current) return;
          const t = Math.min(1, Math.max(0, (now - start) / total));
          const leg = Math.min(stops.length - 2, Math.floor(t * (stops.length - 1)));
          const local = t * (stops.length - 1) - leg;
          const eased = local < 0.5 ? 2 * local * local : 1 - Math.pow(-2 * local + 2, 2) / 2;
          setPos(Math.round((stops[leg] + (stops[leg + 1] - stops[leg]) * eased) * 10) / 10);
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const old = Math.round(pos);

  return (
    <div ref={frame} className="ba" style={{ '--pos': `${pos}%` } as React.CSSProperties}>
      <img
        src="/lp/sigc-after-1280.webp"
        srcSet="/lp/sigc-after-720.webp 720w, /lp/sigc-after-1280.webp 1280w, /lp/sigc-after-1920.webp 1920w, /lp/sigc-after-2640.webp 2640w"
        sizes={SIZES}
        width={1280}
        height={640}
        alt="The Sussex Inlet Golf Club website I built: the headline Where nature meets the fairway over an aerial photo of the clubhouse and putting green"
        loading="lazy"
        decoding="async"
      />
      <img
        className="ba-before"
        src="/lp/sigc-before-1280.webp"
        srcSet="/lp/sigc-before-720.webp 720w, /lp/sigc-before-1280.webp 1280w, /lp/sigc-before-1400.webp 1400w"
        sizes={SIZES}
        width={1280}
        height={640}
        alt="The club’s previous website"
        loading="lazy"
        decoding="async"
      />
      <span className="ba-tag left-3.5" aria-hidden="true">
        Before
      </span>
      <span className="ba-tag right-3.5" aria-hidden="true">
        After
      </span>
      <span className="ba-line" aria-hidden="true">
        <span className="ba-knob">
          <ArrowsHorizontal size={26} weight="bold" />
        </span>
      </span>
      <input
        className="ba-range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={old}
        aria-label="Compare the old website with the new one. Move left for more of the new site, right for more of the old."
        aria-valuetext={`${old}% old website, ${100 - old}% new website`}
        onPointerDown={() => {
          used.current = true;
        }}
        onChange={(e) => {
          used.current = true;
          setPos(Number(e.target.value));
          if (!counted.current) {
            counted.current = true;
            trackEvent('lp_before_after_used');
          }
        }}
      />
    </div>
  );
}
