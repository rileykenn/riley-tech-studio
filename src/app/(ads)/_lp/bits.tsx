import { LockSimple, Star } from '@phosphor-icons/react/dist/ssr';
import { siteDomain } from './data';

/** The Riley Tech Studio R mark. Takes the current text colour. */
export function RMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 676.4 688.5" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M0 0.5 L4.7 0 L29.7 5 L34.7 5 L83.7 14 L160.7 26 L167.7 28 L172.7 28 L204.7 34 L222.7 36 L241.7 40 L246.7 40 L307.7 50 L311.5 51.5 L311.7 53 L311.9 51.5 L313.7 51 L316.6 52.5 L316.7 54 L316.8 52.5 L319.7 52 L386.7 64 L391.7 64 L417.7 69 L435.7 71 L514.7 84 L518.7 86.4 L533.7 100.4 L605.7 169.7 L608.1 174.5 L604.8 180.5 L438.8 335.5 L426.7 347.6 L425.2 350.5 L430.7 361.4 L676.4 688.5 L664.7 683 L634.7 666 L575.9 630.5 L540.9 607.5 L498.9 577.5 L444.7 536.6 L260.7 387.6 L221.6 354.5 L213.6 348.5 L209.7 347 L200.2 347.5 L200.2 508.5 L199.2 514.5 L188.8 527.5 L138.8 581.5 L83.7 638.3 L80.7 640 L80.3 190.5 L82.3 190.5 L132.8 236.5 L195.7 291 L327.7 291 L334.6 287.5 L341.6 281.5 L433.6 194.5 L446.2 181.5 L440.7 176 L407.7 176 L404.7 177 L237.7 177 L234.7 178 L194.7 178 L188.7 174.6Z"
      />
    </svg>
  );
}

export function Stars({ size = 18 }: { size?: number }) {
  return (
    <span className="stars" role="img" aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} weight="fill" aria-hidden="true" />
      ))}
    </span>
  );
}

/**
 * The top of a browser window, showing the address the site really lives at.
 * Anything passed in sits at the right-hand end, like a browser's own buttons.
 */
export function BrowserBar({ url, children }: { url: string; children?: React.ReactNode }) {
  return (
    <div className="browser-bar">
      <i />
      <i />
      <i />
      <span className="browser-url">
        <LockSimple size={11} weight="fill" aria-hidden="true" />
        <span>{siteDomain(url)}</span>
      </span>
      {children}
    </div>
  );
}
