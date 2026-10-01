// Compact teaser band between CleanRoute Pro and the rest of the work:
// "Wanna see more?" over rows of small landscape tiles drifting in
// alternating directions. The tiles are placeholders — as screenshots of
// past client work land in /public, swap them into TILE_SHOTS below and
// they replace the empty frames automatically.

const TILE_SHOTS: Array<string | null> = Array.from({ length: 8 }, () => null);

function TileRow({ direction }: { direction: 'left' | 'right' }) {
  const set = (ariaHidden: boolean) => (
    <div className="wsm-set" aria-hidden={ariaHidden || undefined}>
      {TILE_SHOTS.map((shot, i) => (
        <div key={i} className="wsm-tile">
          <span className="wsm-tile-bar" />
          {shot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shot} alt="" className="wsm-tile-shot" />
          )}
        </div>
      ))}
    </div>
  );
  return (
    <div className={direction === 'right' ? 'wsm-row wsm-row-right' : 'wsm-row'}>
      <div className="wsm-track">
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}

export default function WannaSeeMore() {
  return (
    <section className="wsm-section" aria-label="See more of our work">
      <div className="wsm-bg" aria-hidden="true">
        <TileRow direction="left" />
        <TileRow direction="right" />
        <TileRow direction="left" />
      </div>
      <div className="wsm-scrim" aria-hidden="true" />
      <div className="section-container wsm-content">
        <h2 className="wsm-heading">Wanna see more?</h2>
        <p className="wsm-copy">
          See more variety in our work &mdash; everything from websites to custom
          software &mdash; and the reviews from our spectacular clients.
        </p>
        <div className="wsm-actions">
          <a href="/work" className="btn-primary">
            See more work
          </a>
          <a href="/#contact" className="btn-secondary">
            Contact me now
          </a>
        </div>
      </div>
    </section>
  );
}
