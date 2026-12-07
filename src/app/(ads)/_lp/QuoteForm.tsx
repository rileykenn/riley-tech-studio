'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChatCircleText, Check, Phone } from '@phosphor-icons/react';
import { Stars } from './bits';
import {
  BUSINESS_TYPES,
  CTA_LABEL,
  GENERAL_ENQUIRY,
  NEEDS,
  NEW_WEBSITE,
  PHONE_DISPLAY,
  PHONE_SMS,
  PHONE_SMS_AFTER_MESSAGE,
  PHONE_TEL,
  reviewForBusiness,
} from './data';
import { readAttribution, trackEvent, trackLead } from './track';

type FieldKey = 'company' | 'name' | 'email' | 'phone' | 'notes';
type Errors = Partial<Record<FieldKey, string>>;

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELD_ORDER: FieldKey[] = ['company', 'name', 'email', 'phone', 'notes'];

/**
 * The quote request: two tap questions, then contact details and a message.
 * Only a new website asks for the free demo. Software development and general
 * enquiries go through the same steps and send a message; a general enquiry must have one.
 * Used twice: in the slide-in panel and at the bottom of the page.
 */
export function QuoteForm({
  town,
  where,
  onNeedChange,
  onSent,
}: {
  town: string;
  where: 'panel' | 'page';
  /** Called with the answer to "How can I help?" each time it is picked. */
  onNeedChange?: (need: string) => void;
  /** Called once the request has been stored. */
  onSent?: () => void;
}) {
  const id = useId();
  const [step, setStep] = useState(0); // 0 need, 1 business, 2 details, 3 sent
  const [need, setNeed] = useState('');
  const [business, setBusiness] = useState('');
  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [trap, setTrap] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const demo = need === NEW_WEBSITE;
  const general = need === GENERAL_ENQUIRY;
  const startedAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const counted = useRef(new Set<number>());

  // When the form appeared, on the same clock as an event's timeStamp.
  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  // Move focus to the new question so keyboard and screen-reader users follow
  // along. In the panel, start each question from the top: on a short screen
  // the last one may have been scrolled.
  useEffect(() => {
    if (!hasMoved.current) return;
    const el = heading.current;
    if (where === 'panel') el?.closest('dialog')?.scrollTo({ top: 0 });
    el?.focus({ preventScroll: where === 'panel' });
  }, [step, where]);

  const go = (next: number) => {
    hasMoved.current = true;
    // Count a step the first time it is reached, not again after going back.
    if (next > step && next < 3 && !counted.current.has(next)) {
      counted.current.add(next);
      trackEvent('lp_quote_step', { step: next + 1, where });
    }
    setStep(next);
  };

  /** Typing in a field clears its error, so a fixed field stops looking wrong. */
  const edit = (key: FieldKey, set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  /** Enter (the "next" key on a phone keyboard) moves on a field instead of sending early. */
  const nextOnEnter = (to: FieldKey) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    document.getElementById(`${id}-${to}`)?.focus();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const found: Errors = {};
    if (company.trim().length < 2)
      found.company = demo
        ? 'Add your business name so I can build your demo. A working name is fine.'
        : 'Add your business name. A working name is fine.';
    if (name.trim().length < 2) found.name = 'Add your name so I know who to ask for.';
    if (!email.trim()) found.email = 'Add your email so I can get back to you.';
    else if (!EMAIL_OK.test(email.trim())) found.email = 'That email looks off. Check it and try again.';
    const digits = phone.replace(/\D/g, '');
    if (!digits) found.phone = 'Add your phone number so I can call you back.';
    else if (digits.length < 8 || digits.length > 15) found.phone = 'That number doesn’t look right. Check it and try again.';
    if (general && notes.trim().length < 2) found.notes = 'Add your message so I know how I can help.';
    setErrors(found);
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    setSending(true);
    setFailed(false);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company,
          name,
          email,
          phone,
          need,
          business,
          town,
          notes,
          lp_ref: trap,
          page: window.location.pathname,
          attribution: readAttribution(),
          elapsedMs: Math.round(e.timeStamp - startedAt.current),
          test: new URLSearchParams(window.location.search).has('lead_test'),
        }),
        // A stalled connection gives up after 20 seconds and says so, instead of sitting on "Sending".
        signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(20_000) : undefined,
      });
      const data = (await res.json().catch(() => ({}))) as {
        fields?: Errors;
        flagged?: boolean;
      };
      if (res.status === 400 && data.fields && Object.keys(data.fields).length) {
        setErrors(data.fields);
        const firstBad = FIELD_ORDER.find((k) => data.fields?.[k]);
        if (firstBad) document.getElementById(`${id}-${firstBad}`)?.focus();
        return;
      }
      if (!res.ok) throw new Error(`Lead request failed: ${res.status}`);
      // From here the request is stored. Nothing below may turn that into "did not send".
      try {
        if (!data.flagged) trackLead({ email, phone, need, business, town });
      } catch {
        // measurement never changes what the visitor is told
      }
      onSent?.();
      go(3);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  const headingClass = 'display text-[clamp(1.5rem,7.9vw,2rem)] sm:text-[2.4rem] outline-none';

  if (step === 3) {
    const firstName = name.trim().split(/\s+/)[0];
    return (
      <div className="step-in" role="status">
        <span className="grid h-14 w-14 place-items-center bg-blue text-on-blue">
          <Check size={30} weight="bold" aria-hidden="true" />
        </span>
        <h3 ref={heading} tabIndex={-1} className={`${headingClass} mt-6`}>
          Got it{firstName ? `, ${firstName}` : ''}.
        </h3>
        <p className="mt-4 max-w-[30em] text-[1.1rem] opacity-80">
          {demo
            ? 'Your demo request is with me now. I reply within one business day, and if I need anything else for your demo, I’ll ask then.'
            : 'Your message is with me now. I reply within one business day.'}{' '}
          I’ll call you or email you.
        </p>
        <p className="mt-8 font-bold">Rather talk now?</p>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1">
          <a href={PHONE_TEL} className="call-link" data-track="call" data-where={`${where}-sent`}>
            <Phone size={20} weight="fill" aria-hidden="true" />
            Call {PHONE_DISPLAY}
          </a>
          <a
            href={demo ? PHONE_SMS : PHONE_SMS_AFTER_MESSAGE}
            className="call-link"
            data-track="text"
            data-where={`${where}-sent`}
          >
            <ChatCircleText size={20} weight="fill" aria-hidden="true" />
            Send a text
          </a>
        </div>
      </div>
    );
  }

  const proof = reviewForBusiness(business);

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-center gap-4">
        <div className="progress flex-1" aria-hidden="true">
          <i data-on={step >= 0} />
          <i data-on={step >= 1} />
          <i data-on={step >= 2} />
        </div>
        <p className="text-[0.9rem] font-bold opacity-70" aria-live="polite">
          Step {step + 1} of 3
        </p>
      </div>

      {step === 0 && (
        <div key="need" className="step-in mt-7" role="group" aria-labelledby={`${id}-q`}>
          <h3 id={`${id}-q`} ref={heading} tabIndex={-1} className={headingClass}>
            How can I help?
          </h3>
          <div className="mt-6 grid gap-2.5">
            {NEEDS.map((option) => (
              <button
                key={option}
                type="button"
                className="option"
                aria-pressed={need === option}
                onClick={() => {
                  // A different answer asks different things, so errors from the last one go.
                  if (option !== need) {
                    setErrors({});
                    setFailed(false);
                  }
                  setNeed(option);
                  onNeedChange?.(option);
                  go(1);
                }}
              >
                {option}
                <ArrowRight size={20} weight="bold" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div key="business" className="step-in mt-7" role="group" aria-labelledby={`${id}-q`}>
          <h3 id={`${id}-q`} ref={heading} tabIndex={-1} className={headingClass}>
            What kind of business?
          </h3>
          <div className="mt-6 grid gap-2.5">
            {BUSINESS_TYPES.map((option) => (
              <button
                key={option}
                type="button"
                className="option"
                aria-pressed={business === option}
                onClick={() => {
                  setBusiness(option);
                  go(2);
                }}
              >
                {option}
                <ArrowRight size={20} weight="bold" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div key="details" className="step-in mt-7" role="group" aria-labelledby={`${id}-q`}>
          <h3 id={`${id}-q`} ref={heading} tabIndex={-1} className={headingClass}>
            {demo ? 'Who’s the demo for?' : 'Who should I reply to?'}
          </h3>
          <div className="mt-6 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="field">
                <label htmlFor={`${id}-company`}>Business name</label>
                <input
                  id={`${id}-company`}
                  name="company"
                  type="text"
                  autoComplete="organization"
                  enterKeyHint="next"
                  maxLength={120}
                  required
                  value={company}
                  onChange={edit('company', setCompany)}
                  onKeyDown={nextOnEnter('name')}
                  aria-invalid={errors.company ? true : undefined}
                  aria-describedby={errors.company ? `${id}-company-err` : undefined}
                />
                {errors.company && (
                  <p id={`${id}-company-err`} className="error" role="alert">
                    {errors.company}
                  </p>
                )}
              </div>
              <div className="field">
                <label htmlFor={`${id}-name`}>Your name</label>
                <input
                  id={`${id}-name`}
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  maxLength={120}
                  required
                  value={name}
                  onChange={edit('name', setName)}
                  onKeyDown={nextOnEnter('email')}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? `${id}-name-err` : undefined}
                />
                {errors.name && (
                  <p id={`${id}-name-err`} className="error" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="field">
                <label htmlFor={`${id}-email`}>Email</label>
                <input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="off"
                  enterKeyHint="next"
                  maxLength={320}
                  required
                  value={email}
                  onChange={edit('email', setEmail)}
                  onKeyDown={nextOnEnter('phone')}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? `${id}-email-err` : undefined}
                />
                {errors.email && (
                  <p id={`${id}-email-err`} className="error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="field">
                <label htmlFor={`${id}-phone`}>Phone</label>
                <input
                  id={`${id}-phone`}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  maxLength={40}
                  required
                  value={phone}
                  onChange={edit('phone', setPhone)}
                  onKeyDown={nextOnEnter('notes')}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
                />
                {errors.phone && (
                  <p id={`${id}-phone-err`} className="error" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${id}-notes`}>
                Message {!general && <span className="optional">optional</span>}
              </label>
              <textarea
                id={`${id}-notes`}
                name="notes"
                rows={3}
                maxLength={2000}
                required={general}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (errors.notes) setErrors((current) => ({ ...current, notes: undefined }));
                }}
                aria-invalid={errors.notes ? true : undefined}
                aria-describedby={errors.notes ? `${id}-notes-err` : undefined}
              />
              {errors.notes && (
                <p id={`${id}-notes-err`} className="error" role="alert">
                  {errors.notes}
                </p>
              )}
            </div>

            {/* Left empty by people. Its name and label mean nothing to a browser's
                autofill, so a saved address can never fill it in by accident. */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '-9999px',
                width: 1,
                height: 1,
                overflow: 'hidden',
              }}
            >
              <label htmlFor={`${id}-ref`}>Leave this empty</label>
              <input
                id={`${id}-ref`}
                name="lp_ref"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={trap}
                onChange={(e) => setTrap(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-lg mt-6 w-full" disabled={sending}>
            {sending ? 'Sending' : demo ? CTA_LABEL : 'Send message'}
            <ArrowRight size={22} weight="bold" aria-hidden="true" />
          </button>
          {failed && (
            <p className="mt-4 font-bold" role="alert">
              That didn’t send. Try again, or call or text me on{' '}
              <a href={PHONE_TEL} className="underline" data-track="call" data-where={`${where}-error`}>
                {PHONE_DISPLAY}
              </a>
              .
            </p>
          )}
          <p className="mt-4 text-[0.95rem] opacity-75">
            {demo ? 'The demo is free, with no obligation. ' : ''}I reply within one business day. No mailing list,
            and I never sell your details.{' '}
            <a href="/privacy" className="underline underline-offset-4" target="_blank" rel="noopener">
              Privacy
            </a>
          </p>

          <figure className="form-proof">
            <Stars size={15} />
            <blockquote>“{proof.quote}”</blockquote>
            <figcaption>
              {proof.name}, {proof.business}. Google&nbsp;review.
            </figcaption>
          </figure>
        </div>
      )}

      {step > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.95rem]">
          <button type="button" className="call-link" onClick={() => go(step - 1)}>
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            Back
          </button>
          <p className="opacity-70">{[need, step > 1 ? business : ''].filter(Boolean).join(', ')}</p>
        </div>
      )}
    </form>
  );
}
