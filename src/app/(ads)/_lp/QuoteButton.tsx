'use client';

import { ArrowRight } from '@phosphor-icons/react';
import { CTA_LABEL } from './data';

export const QUOTE_EVENT = 'rts:open-quote';
export type QuoteEventDetail = { where: string };

/**
 * The page's one call to action. It is a plain link to the form at the bottom
 * of the page, so it works before any script has loaded; once the page is
 * live it opens the quote panel instead.
 */
export function QuoteButton({ where, className = 'btn' }: { where: string; className?: string }) {
  return (
    <a
      href="#quote"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent<QuoteEventDetail>(QUOTE_EVENT, { detail: { where } }));
      }}
    >
      {CTA_LABEL}
      <ArrowRight size={20} weight="bold" aria-hidden="true" />
    </a>
  );
}
