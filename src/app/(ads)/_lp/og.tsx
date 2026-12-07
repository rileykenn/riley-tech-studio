import { ImageResponse } from 'next/og';
import type { Town } from './data';

// The picture shown when a landing page link is shared (texts, Facebook,
// LinkedIn, Slack). One per town, so a Nowra link says Nowra.
// Same rules as the page: the offer, no prices.

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = (town: Town) => `Web design ${town.inPhrase}. Get a free demo site before you pay. Riley Tech Studio.`;

const R_PATH =
  'M0 0.5 L4.7 0 L29.7 5 L34.7 5 L83.7 14 L160.7 26 L167.7 28 L172.7 28 L204.7 34 L222.7 36 L241.7 40 L246.7 40 L307.7 50 L311.5 51.5 L311.7 53 L311.9 51.5 L313.7 51 L316.6 52.5 L316.7 54 L316.8 52.5 L319.7 52 L386.7 64 L391.7 64 L417.7 69 L435.7 71 L514.7 84 L518.7 86.4 L533.7 100.4 L605.7 169.7 L608.1 174.5 L604.8 180.5 L438.8 335.5 L426.7 347.6 L425.2 350.5 L430.7 361.4 L676.4 688.5 L664.7 683 L634.7 666 L575.9 630.5 L540.9 607.5 L498.9 577.5 L444.7 536.6 L260.7 387.6 L221.6 354.5 L213.6 348.5 L209.7 347 L200.2 347.5 L200.2 508.5 L199.2 514.5 L188.8 527.5 L138.8 581.5 L83.7 638.3 L80.7 640 L80.3 190.5 L82.3 190.5 L132.8 236.5 L195.7 291 L327.7 291 L334.6 287.5 L341.6 281.5 L433.6 194.5 L446.2 181.5 L440.7 176 L407.7 176 L404.7 177 L237.7 177 L234.7 178 L194.7 178 L188.7 174.6Z';

export function landingOgImage(town: Town) {
  const place = town.inPhrase;
  const long = place.length > 16;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#f3f4f1',
          color: '#0c0e0d',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="46" height="47" viewBox="0 0 676.4 688.5">
            <path fill="#0c0e0d" fillRule="evenodd" d={R_PATH} />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -0.5 }}>Riley Tech Studio</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: long ? 76 : 96, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>Web design</div>
          <div style={{ fontSize: long ? 76 : 96, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, color: '#0054fb' }}>
            {`${place}.`}
          </div>
          <div style={{ marginTop: 28, fontSize: 40, fontWeight: 600, color: '#39403c' }}>
            See your new website before you pay.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 14, fontSize: 26, fontWeight: 700 }}>
          {['Free demo site', 'Free hosting for life', 'No monthly fees'].map((t) => (
            <div key={t} style={{ display: 'flex', padding: '10px 18px', background: '#0c0e0d', color: '#f3f4f1' }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    ogSize,
  );
}
