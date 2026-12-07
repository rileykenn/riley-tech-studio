import { Check, Phone, X } from '@phosphor-icons/react/dist/ssr';
import { RMark } from './bits';
import { COMPARE, PHONE_DISPLAY, PHONE_TEL } from './data';
import { QuoteButton } from './QuoteButton';

/**
 * "Why me?", set out like a pricing page: a typical agency is the
 * plain tier, working with Riley the featured one. "With me" comes first, so
 * phones show it straight under the heading; from tablets up the two sit side
 * by side, "With me" on the right like a featured plan, and every point lines
 * up with the one it is compared with. Styles: compare.css.
 */
export function Compare() {
  return (
    <section className="section rule-top" id="compare" aria-labelledby="why-title">
      <div className="wrap">
        <div className="text-center">
          <h2 id="why-title" className="display h2 reveal">
            Why me?
          </h2>
        </div>

        {/* --tier-rows tells the shared grid how many points there are, so the rows still line up if one is added. */}
        <div className="tier-group reveal" style={{ '--tier-rows': String(COMPARE.length) } as React.CSSProperties}>
          <div className="tier tier-mine on-night">
            {/* The name comes first for screen readers; the R mark line shows above it. */}
            <div className="tier-head">
              <h3 id="tier-mine-name" className="tier-name display">
                With me
              </h3>
              <p className="tier-brand">
                <RMark className="tier-logo" />
                Riley Tech Studio
              </p>
            </div>
            <ul role="list" className="tier-list" aria-labelledby="tier-mine-name">
              {COMPARE.map((row) => (
                <li key={row.mine}>
                  <span className="tier-mark">
                    <Check size={14} weight="bold" aria-hidden="true" />
                  </span>
                  <span>{row.mine}</span>
                </li>
              ))}
            </ul>
            {/* Tablets and up only: phones already have the call and quote buttons pinned to the bottom of the screen. */}
            <div className="tier-foot">
              <QuoteButton where="compare" className="btn tier-cta" />
              <a href={PHONE_TEL} className="call-link" data-track="call" data-where="compare">
                <Phone size={20} weight="fill" aria-hidden="true" />
                Call Riley on {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="tier tier-usual">
            <div className="tier-head">
              <h3 id="tier-usual-name" className="tier-name display">
                At a typical agency
              </h3>
            </div>
            {/* role="list" because Safari stops announcing a list once its bullets are styled away. */}
            <ul role="list" className="tier-list" aria-labelledby="tier-usual-name">
              {COMPARE.map((row) => (
                <li key={row.usual}>
                  <span className="tier-mark">
                    <X size={15} weight="bold" aria-hidden="true" />
                  </span>
                  <span>{row.usual}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
