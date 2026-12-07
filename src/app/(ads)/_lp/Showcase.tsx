'use client';

/* eslint-disable @next/next/no-img-element -- these are pre-sized WebP files with their own srcset, so there is nothing for the image optimiser to do */

import { useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { BrowserBar, Stars } from './bits';
import { businessWithPlace, CLIENTS, pageHeight, scrollSeconds, siteLabel, tagLine, type ClientSlug } from './data';
import { trackEvent } from './track';

/**
 * Pick a business, see the real site: the full page scrolls slowly inside a
 * browser frame, with the phone version beside it, on that client's own colour.
 * `order` is every client, nearest to the visitor's town first.
 */
export function Showcase({ first, order }: { first: ClientSlug; order: ClientSlug[] }) {
  const [slug, setSlug] = useState<ClientSlug>(first);
  const c = CLIENTS[slug];

  // The site that opens first, then the nearest ones: a row to swipe on phones, a plain list of names on desktops.
  const pickOrder = [first, ...order.filter((s) => s !== first)];

  const pick = (next: ClientSlug) => {
    if (next === slug) return;
    setSlug(next);
    trackEvent('lp_showcase_select', { client: next });
  };

  const pageH = pageHeight(slug);
  const duration = scrollSeconds(pageH);

  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h2 id="work-title" className="display h2 reveal">
            See one I built for a business like yours.
          </h2>
        </div>

        <div className="chip-row mt-7 lg:hidden" role="group" aria-label="Choose a website">
          {pickOrder.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              aria-pressed={s === slug}
              onClick={() => pick(s)}
              onFocus={(e) => e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })}
            >
              <span>{CLIENTS[s].name}</span>
              <small>{tagLine(CLIENTS[s])}</small>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,248px)_minmax(0,1fr)] lg:gap-10">
          {/* Names only: what each business does and where it is shows under the site once it is picked. */}
          <div className="hidden lg:block" role="group" aria-label="Choose a website">
            {pickOrder.map((s) => (
              <button key={s} type="button" className="rail-item" aria-pressed={s === slug} onClick={() => pick(s)}>
                {CLIENTS[s].name}
                {CLIENTS[s].concept && <small>Concept</small>}
              </button>
            ))}
          </div>

          <div>
            <div className="stage" style={{ backgroundColor: c.stage.bg, color: c.stage.fg }}>
              <div key={slug} className="relative px-[4.5%] pb-[6%] pt-[4.5%] lg:px-[6%] lg:pb-[5.5%] lg:pt-[5.5%]">
                <div className="browser stage-in w-full lg:w-[86%]">
                  <BrowserBar url={c.url} />
                  <div className="browser-view">
                    <img
                      className="is-scrolling"
                      style={{ '--dur': `${duration}s` } as React.CSSProperties}
                      src={`/lp/${slug}-page-900.webp`}
                      srcSet={`/lp/${slug}-page-560.webp 560w, /lp/${slug}-page-900.webp 900w, /lp/${slug}-page-1280.webp 1280w`}
                      // Phones are told a smaller size than the truth so they take the 900 file, not the big one.
                      sizes="(max-width: 639px) 300px, (max-width: 1023px) 90vw, 760px"
                      width={900}
                      height={pageH}
                      alt={`${siteLabel(c)}, scrolling from the top of the page`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <div className="phone stage-in-late absolute bottom-[3.5%] right-[3.5%] w-[27%] lg:bottom-[5%] lg:right-[5%] lg:w-[21%]">
                  <img
                    src={`/lp/${slug}-phone.webp`}
                    width={390}
                    height={844}
                    alt={`${siteLabel(c)} on a phone`}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>

            <div aria-live="polite">
              <div
                key={`${slug}-caption`}
                className="stage-in mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-12"
              >
                <div>
                  <h3 className="display text-[2rem] lg:text-[2.5rem]">{c.name}</h3>
                  <p className="mt-2 text-ink-2">
                    {c.kind}. {c.place}.
                  </p>
                  {c.concept && (
                    <p className="mt-2 font-bold">A concept I designed for them. They are not a client.</p>
                  )}
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener"
                    className="call-link mt-2 text-[0.98rem]"
                    onClick={() => trackEvent('lp_live_site_click', { client: slug })}
                  >
                    {c.concept ? 'See the concept site' : 'Visit the live site'}
                    <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
                {c.review && (
                  <figure>
                    <Stars />
                    <blockquote className="mt-2.5 text-[1.18rem] font-[600] leading-snug lg:text-[1.3rem]">
                      “{c.review.quote}”
                    </blockquote>
                    <figcaption className="mt-2 text-[0.95rem] text-ink-3">
                      {c.review.name}, {businessWithPlace(slug)}. Google&nbsp;review.
                    </figcaption>
                  </figure>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
