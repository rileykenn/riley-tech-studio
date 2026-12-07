'use client';

import { useEffect, useRef, useState } from 'react';
import { Phone, X } from '@phosphor-icons/react';
import { RMark } from './bits';
import { NEW_WEBSITE, PHONE_DISPLAY, PHONE_TEL } from './data';
import { QUOTE_EVENT, type QuoteEventDetail } from './QuoteButton';
import { QuoteForm } from './QuoteForm';
import { captureAttribution, trackContactClick, trackEvent } from './track';

/**
 * The slide-in quote panel, plus the page's two bits of housekeeping that need
 * a browser: remembering which ad the visitor came from, and counting taps on
 * the phone number and text links (any link marked data-track="call" or "text").
 */
export function QuoteDialog({ town }: { town: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The form is created the first time the panel opens and then kept, so
  // closing the panel to re-read the page never loses what was typed.
  const [opened, setOpened] = useState(false);
  // It only starts again from a blank form after a request has been sent.
  const [session, setSession] = useState(0);
  // The answer to "How can I help?": only a new website comes with the free demo,
  // so the panel's title only promises one then.
  const [need, setNeed] = useState('');
  const sent = useRef(false);
  // True only when a press began on the dimmed area beside the panel.
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    captureAttribution();

    const onOpen = (e: Event) => {
      const where = (e as CustomEvent<QuoteEventDetail>).detail?.where ?? 'unknown';
      const el = dialog.current;
      if (!el || el.open) return;
      el.showModal();
      setOpened(true);
      document.documentElement.style.overflow = 'hidden';
      trackEvent('lp_quote_open', { where });
    };

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[data-track]');
      if (!link) return;
      const kind = link.getAttribute('data-track');
      if (kind !== 'call' && kind !== 'text') return;
      trackContactClick(kind, link.getAttribute('data-where') ?? 'unknown');
    };

    window.addEventListener(QUOTE_EVENT, onOpen);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener(QUOTE_EVENT, onOpen);
      document.removeEventListener('click', onClick);
      document.documentElement.style.overflow = '';
    };
  }, []);

  const onClose = () => {
    document.documentElement.style.overflow = '';
    if (sent.current) {
      sent.current = false;
      setSession((n) => n + 1);
      setNeed('');
    }
  };

  return (
    <dialog
      ref={dialog}
      className="quote-dialog"
      aria-labelledby="quote-dialog-title"
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // A click on the dimmed area lands on the dialog element itself. It
        // only closes the panel if the press also started there, so dragging
        // to select text in a field and letting go outside does nothing.
        if (e.target === e.currentTarget && pressedBackdrop.current) e.currentTarget.close();
        pressedBackdrop.current = false;
      }}
    >
      <div className="flex min-h-full flex-col px-5 pb-8 pt-4 sm:px-10 sm:pb-10 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="quote-dialog-title" className="flex items-center gap-2.5 text-[1.02rem] font-bold">
            <RMark className="h-6 w-6" />
            {need && need !== NEW_WEBSITE ? 'Get in touch' : 'Your free demo'}
          </h2>
          <button
            type="button"
            className="-mr-2 grid h-12 w-12 place-items-center"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={24} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex-1 sm:mt-9">
          {opened && (
            <QuoteForm
              key={session}
              town={town}
              where="panel"
              onNeedChange={setNeed}
              onSent={() => {
                sent.current = true;
              }}
            />
          )}
        </div>

        <p className="quote-foot mt-10 border-t border-rule pt-5 text-[0.98rem] text-ink-2">
          Prefer to talk it through?{' '}
          <a href={PHONE_TEL} className="call-link align-middle text-ink" data-track="call" data-where="panel">
            <Phone size={18} weight="fill" aria-hidden="true" />
            Call Riley on {PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </dialog>
  );
}
