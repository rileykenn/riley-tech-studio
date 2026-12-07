/* eslint-disable @next/next/no-img-element -- these are pre-sized WebP files with their own srcset, so there is nothing for the image optimiser to do */
import { ChatCircleText, Phone } from '@phosphor-icons/react/dist/ssr';
import { BrowserBar, RMark, Stars } from './bits';
import {
  ABN,
  businessWithPlace,
  CLIENTS,
  COUNT_WORDS,
  EMAIL,
  PHONE_DISPLAY,
  PHONE_SMS,
  PHONE_TEL,
  RESULTS_CLIENT,
  REVIEWS,
  SHOW_RESULTS,
  type ClientReview,
  type ClientSlug,
} from './data';
import { QuoteForm } from './QuoteForm';
import { ScrollRegion } from './ScrollRegion';

function ReviewCard({ review }: { review: ClientReview }) {
  return (
    <figure className="review">
      <Stars />
      <blockquote>“{review.quote}”</blockquote>
      <figcaption>
        <img
          src={`/lp/${review.slug}-tile-360.webp`}
          width={360}
          height={225}
          alt=""
          loading="lazy"
          decoding="async"
          className="review-site"
        />
        <span>
          <span className="block font-bold">{review.name}</span>
          <span className="block text-ink-3">{businessWithPlace(review.slug)}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * One review set large beside the site it is about, two under it, then the
 * rest: a row to swipe on phones, four across on a desktop. Clients already
 * seen higher up the page (the hero's review, the Showcase's first site and, when
 * it is on the page, the results section) go to the end, so the large quote is
 * always a new voice.
 * A town can pick the large one itself (`lead`, from the town's reviewLead).
 */
export function Reviews({
  heroReview,
  showcaseFirst,
  lead: leadSlug,
}: {
  heroReview: ClientSlug;
  showcaseFirst: ClientSlug;
  lead?: ClientSlug;
}) {
  const seen = SHOW_RESULTS ? [heroReview, showcaseFirst, RESULTS_CLIENT] : [heroReview, showcaseFirst];
  const ordered = [...REVIEWS.filter((r) => !seen.includes(r.slug)), ...REVIEWS.filter((r) => seen.includes(r.slug))];
  const picked = ordered.findIndex((r) => r.slug === leadSlug);
  if (picked > 0) ordered.unshift(...ordered.splice(picked, 1));
  const lead = ordered[0];
  const rest = ordered.slice(1);
  const pair = rest.slice(0, 2);
  const more = rest.slice(2);
  const leadClient = CLIENTS[lead.slug];

  return (
    <section className="section rule-top" id="reviews" aria-label="Customer reviews">
      <div className="wrap">
        <figure className="review-lead reveal">
          <div>
            <Stars size={22} />
            <blockquote className="display">“{lead.quote}”</blockquote>
            <figcaption>
              <span className="font-bold">{lead.name}</span>
              <span className="text-ink-3">{businessWithPlace(lead.slug)}</span>
            </figcaption>
          </div>
          <div className="browser review-lead-site" aria-hidden="true">
            <BrowserBar url={leadClient.url} />
            <img
              src={`/lp/${lead.slug}-tile-640.webp`}
              srcSet={`/lp/${lead.slug}-tile-360.webp 360w, /lp/${lead.slug}-tile-640.webp 640w`}
              sizes="(max-width: 767px) 1px, 440px"
              width={640}
              height={400}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>

        <div className="review-pair">
          {pair.map((review) => (
            <ReviewCard key={review.slug} review={review} />
          ))}
        </div>

        {more.length > 0 && (
          <>
            <p className="review-hint">{COUNT_WORDS[more.length]} more. Swipe across.</p>
            <ScrollRegion className="review-more" label="More customer reviews">
              {more.map((review) => (
                <ReviewCard key={review.slug} review={review} />
              ))}
            </ScrollRegion>
          </>
        )}
      </div>
    </section>
  );
}

export function Closing({ town }: { town: string }) {
  return (
    <section id="quote" className="on-night bg-night text-on-night" aria-labelledby="quote-title">
      {/* Old links to /#contact (the old home page's form) land here too: a redirect can't move a #fragment. */}
      <span id="contact" aria-hidden="true" />
      {/* On phones the form comes straight after the headline; the call and text links follow it. */}
      <div className="wrap grid gap-x-24 gap-y-9 py-[clamp(64px,9vw,128px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:grid-rows-[auto_1fr] lg:gap-y-7">
        <div>
          <h2 id="quote-title" className="display text-[clamp(2.7rem,7.4vw,5.6rem)]">
            Tell me about your business. I’ll build you a free demo.
          </h2>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <QuoteForm town={town} where="page" />
        </div>
        <div className="flex flex-col gap-x-9 border-t border-rule-night pt-5 sm:flex-row sm:items-center lg:items-start lg:border-0 lg:pt-0">
          <p className="mb-1 font-bold sm:mb-0 lg:hidden">Rather talk?</p>
          <a href={PHONE_TEL} className="call-link" data-track="call" data-where="closing">
            <Phone size={20} weight="fill" aria-hidden="true" />
            Call {PHONE_DISPLAY}
          </a>
          <a href={PHONE_SMS} className="call-link" data-track="text" data-where="closing">
            <ChatCircleText size={20} weight="fill" aria-hidden="true" />
            Send a text
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="on-night border-t border-rule-night bg-night text-on-night">
      <div className="wrap pb-28 pt-8 text-[0.92rem] text-on-night-2 md:pb-10">
        <div className="flex items-start gap-3">
          <RMark className="mt-0.5 h-6 w-6 flex-none text-on-night" />
          <p>
            <span className="font-bold text-on-night">Riley Tech Studio</span>
            <br />
            Cudmirrah NSW 2540. ABN {ABN}.
            <br />
            <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
              {EMAIL}
            </a>
            <br />
            <a href="/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Privacy
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
