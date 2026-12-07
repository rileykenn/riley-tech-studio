/* eslint-disable @next/next/no-img-element -- these are pre-sized WebP files with their own srcset, so there is nothing for the image optimiser to do */
import { Phone } from '@phosphor-icons/react/dist/ssr';
import { RMark, Stars } from './bits';
import {
  businessWithPlace,
  CLIENTS,
  PHONE_DISPLAY,
  PHONE_TEL,
  siteLabel,
  wallColumns,
  type ClientSlug,
  type Town,
} from './data';
import { QuoteButton } from './QuoteButton';
import { WallTilt } from './WallTilt';

export function Header() {
  return (
    <header className="lp-header">
      <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-2 min-[384px]:gap-4">
        <a
          href="#top"
          className="flex min-h-11 items-center gap-2 min-[384px]:gap-2.5"
          aria-label="Riley Tech Studio, back to top"
        >
          <RMark className="h-7 w-7 flex-none" />
          <span className="whitespace-nowrap text-[0.94rem] font-extrabold tracking-[-0.01em] min-[384px]:text-[1.08rem]">
            Riley Tech Studio
          </span>
        </a>
        {/* From 1100px: any narrower and the links, phone number and button no longer fit on one line. */}
        <nav
          className="hidden items-center gap-7 whitespace-nowrap text-[0.98rem] font-[650] min-[1100px]:flex"
          aria-label="On this page"
        >
          <a href="#work" className="hover:underline hover:underline-offset-4">
            Work
          </a>
          <a href="#compare" className="hover:underline hover:underline-offset-4">
            Why me
          </a>
          <a href="#reviews" className="hover:underline hover:underline-offset-4">
            Reviews
          </a>
        </nav>
        <div className="flex items-center gap-5">
          <a
            href={PHONE_TEL}
            className="call-link max-[383px]:gap-1.5 max-[383px]:text-[0.94rem]"
            data-track="call"
            data-where="header"
          >
            <Phone size={19} weight="fill" aria-hidden="true" className="max-[339px]:hidden" />
            <span className="sr-only">Call Riley on </span>
            {PHONE_DISPLAY}
          </a>
          <QuoteButton where="header" className="btn btn-sm hidden md:inline-flex" />
        </div>
      </div>
    </header>
  );
}

function Tile({ slug, hidden }: { slug: ClientSlug; hidden: boolean }) {
  const c = CLIENTS[slug];
  return (
    <figure className="tile">
      <figcaption className="tile-bar">
        <i />
        <i />
        <i />
        <span>
          {businessWithPlace(slug)}
          {c.concept && ' (concept)'}
        </span>
      </figcaption>
      <img
        src={`/lp/${slug}-tile-640.webp`}
        srcSet={`/lp/${slug}-tile-360.webp 360w, /lp/${slug}-tile-640.webp 640w`}
        sizes="(max-width: 1023px) 176px, 320px"
        width={640}
        height={400}
        alt={hidden ? '' : siteLabel(c)}
        decoding="async"
        fetchPriority={hidden ? 'low' : 'auto'}
      />
    </figure>
  );
}

/**
 * The hero's picture: every site here is real client work, apart from any
 * marked as a concept in its caption, and the ones
 * nearest the visitor's town come first. Three bands of them drift past each
 * other (sideways on phones, as a tilted wall on desktop). Each band holds
 * its sites three times over so the loop never shows a gap; the second and
 * third copies are hidden from screen readers.
 */
function Wall({ columns }: { columns: ClientSlug[][] }) {
  return (
    <div className="wall">
      <div className="wall-plane">
        {columns.map((column, i) => (
          <div className="wall-col" key={i}>
            {[0, 1, 2].map((copy) => (
              <div className="wall-set" key={copy} aria-hidden={copy > 0 ? true : undefined}>
                {column.map((slug) => (
                  <Tile key={slug} slug={slug} hidden={copy > 0} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero({ town }: { town: Town }) {
  const review = CLIENTS[town.heroReview].review;
  const lineThree = `${town.inPhrase}.`;
  // Length of the longest headline line: the CSS sizes the type from it, so
  // "in Nowra." runs huge and "in the Shoalhaven." still fits on one line.
  const chars = Math.max(13.5, lineThree.length);

  return (
    <section id="top" className="hero">
      <div className="wrap">
        <div className="hero-copy">
          <h1 className="display hero-h1" style={{ '--chars': chars } as React.CSSProperties}>
            <span className="line">Look like the </span>
            <span className="line">best business </span>
            <span className="line">{lineThree}</span>
          </h1>
          <p className="hero-sub">
            We specialise in creative design. Give your business the best first impression it deserves.          </p>
          <div className="hero-actions" id="hero-cta">
            <QuoteButton where="hero" className="btn btn-lg" />
            <a href={PHONE_TEL} className="call-link justify-center" data-track="call" data-where="hero">
              <Phone size={20} weight="fill" aria-hidden="true" />
              Call Riley on {PHONE_DISPLAY}
            </a>
          </div>
          {review && (
            <figure className="hero-review">
              <Stars />
              <blockquote className="mt-2 text-[1.04rem] font-[600] leading-snug">“{review.quote}”</blockquote>
              <figcaption className="mt-1.5 text-[0.92rem] text-ink-3">
                {review.name}, {businessWithPlace(town.heroReview)}. Google&nbsp;review.
              </figcaption>
            </figure>
          )}
        </div>
      </div>
      <Wall columns={wallColumns(town)} />
      <WallTilt />
    </section>
  );
}
