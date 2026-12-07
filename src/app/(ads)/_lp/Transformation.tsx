/* eslint-disable @next/next/no-img-element -- these are pre-sized WebP files with their own srcset, so there is nothing for the image optimiser to do */
import { CalendarCheck, Lightning, PhoneCall, UsersThree } from '@phosphor-icons/react/dist/ssr';
import { BrowserBar } from './bits';
import { CLIENTS, pageHeight, RESULTS, RESULTS_ARE_SAMPLES, RESULTS_CLIENT, RESULTS_SOURCE, scrollSeconds, siteLabel } from './data';
import { ResultsFigure } from './ResultsFigure';

/** A small picture for each result, in RESULTS order: online bookings, calls, speed on a phone, visitors. */
const ICONS = [CalendarCheck, PhoneCall, Lightning, UsersThree];

// Sample figures only show while you work on the page (npm run dev), never on the live site.
const SHOW_FIGURES = !RESULTS_ARE_SAMPLES || process.env.NODE_ENV === 'development';

/**
 * "Doesn't just look good.": one client's site beside what it did for the business,
 * on the page's own paper like the sections around it. Styles: results.css.
 */
export function Transformation() {
  const c = CLIENTS[RESULTS_CLIENT];
  const pageH = pageHeight(c.slug);
  const duration = scrollSeconds(pageH);

  return (
    <section className="res rule-top" aria-labelledby="res-title">
      <div className="wrap">
        <div className="res-head">
          <h2 id="res-title" className="display h2 reveal">
            Doesn’t just look good.
          </h2>
          <p className="lede reveal">{RESULTS_SOURCE}</p>
        </div>

        <div className="res-stage">
          <div className="res-devices reveal">
            {/* No data-track here: QuoteDialog counts a click on any link that has one as a call or text. */}
            <a href={c.url} target="_blank" rel="noopener" className="browser">
              <BrowserBar url={c.url} />
              <div className="browser-view">
                <img
                  className="is-scrolling"
                  style={{ '--dur': `${duration}s` } as React.CSSProperties}
                  src={`/lp/${c.slug}-page-900.webp`}
                  srcSet={`/lp/${c.slug}-page-560.webp 560w, /lp/${c.slug}-page-900.webp 900w, /lp/${c.slug}-page-1280.webp 1280w`}
                  sizes="(max-width: 1023px) 100vw, 640px"
                  width={900}
                  height={pageH}
                  alt={siteLabel(c)}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {/* The same site on a phone, over the corner. It repeats the picture beside it, so screen readers skip it. */}
            <div className="phone res-phone" aria-hidden="true">
              <img src={`/lp/${c.slug}-phone.webp`} width={390} height={844} alt="" loading="lazy" decoding="async" />
            </div>
          </div>

          <div className="res-results reveal">
            <ul className="res-grid">
              {RESULTS.map((r, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <li key={r.label} className="res-item">
                    <span className="res-icon" aria-hidden="true">
                      <Icon size={22} weight="duotone" />
                    </span>
                    {SHOW_FIGURES && r.value ? (
                      <ResultsFigure key={r.value} value={r.value} className="res-fig display" />
                    ) : (
                      // Blank until a real figure is in hand: a slot kept for it, never a made-up number.
                      <p className="res-fig res-slot" role="img" aria-label="Figure to come" />
                    )}
                    <p className="res-label">{r.label}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
