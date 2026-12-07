'use client';

import { useEffect } from 'react';

/**
 * Desktop only: the hero's wall of sites leans a few degrees toward the
 * pointer, so it feels like something you can pick up. It renders nothing,
 * does nothing on touch screens, and stays off for people who have asked
 * for reduced motion. The lean itself is two CSS variables read by ads.css.
 */
export function WallTilt() {
  useEffect(() => {
    const hero = document.getElementById('top');
    const plane = hero?.querySelector<HTMLElement>('.wall-plane');
    if (!hero || !plane) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    // Ease toward the pointer instead of snapping to it.
    const step = () => {
      x += (targetX - x) * 0.07;
      y += (targetY - y) * 0.07;
      plane.style.setProperty('--tilt-x', x.toFixed(3));
      plane.style.setProperty('--tilt-y', y.toFixed(3));
      raf = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const onMove = (e: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      targetX = ((e.clientX - box.left) / box.width) * 2 - 1;
      targetY = ((e.clientY - box.top) / box.height) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      wake();
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
