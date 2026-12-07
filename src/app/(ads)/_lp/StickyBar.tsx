'use client';

import { useEffect, useState } from 'react';
import { Phone } from '@phosphor-icons/react';
import { PHONE_TEL } from './data';
import { QuoteButton } from './QuoteButton';

/**
 * Phones only: call and quote buttons pinned to the bottom of the screen.
 * It stays out of the way while the hero's own button is on screen and while
 * the form at the bottom of the page is, so there is never a doubled-up ask.
 */
export function StickyBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const targets = ['hero-cta', 'quote'].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setShow(visible.size === 0);
      },
      { threshold: 0 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sticky-bar" data-show={show} aria-hidden={!show} inert={!show}>
      <a href={PHONE_TEL} className="btn btn-ink" data-track="call" data-where="sticky">
        <Phone size={20} weight="fill" aria-hidden="true" />
        Call Riley
      </a>
      <QuoteButton where="sticky" />
    </div>
  );
}
