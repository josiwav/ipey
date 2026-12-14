import { Pause, Play } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { highlights } from '../../data/presentation';
import { serviceVisual } from '../../data/visualAssets';
import { ArtworkBackground } from './ArtworkBackground';
import { ServiceIdentity } from './ServiceIdentity';

export function Trends() {
  const [paused, setPaused] = useState(false);
  const action = paused ? 'Reanudar movimiento' : 'Pausar movimiento';
  const MotionIcon = paused ? Play : Pause;

  return (
    <section className="trends-section" aria-labelledby="trends-heading">
      <div className="section-heading">
        <h2 id="trends-heading">Tendencias</h2>
        <button type="button" className="icon-button trend-motion-control" aria-label={action} onClick={() => setPaused(current => !current)}>
          <MotionIcon size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="trend-strip" data-paused={paused} tabIndex={0} role="group" aria-label="Selección de tendencias">
        <div className="trend-track">
          {[false, true].map(copy => (
            <div className="trend-cycle" key={String(copy)} aria-hidden={copy || undefined}>
              {highlights.map((highlight, index) => {
                const priority = !copy && index === 0;
                const visual = serviceVisual(highlight.product);
                return (
                  <article className="trend-card service-card service-card-compact" key={highlight.art}>
                    <div className={`trend-banner service-cover artwork artwork-${highlight.product}`}>
                      <div className="service-artwork" style={{ '--focus': highlight.focus, '--tone': visual?.tone } as CSSProperties}>
                        <ArtworkBackground src={`${import.meta.env.BASE_URL}recursos/destacados/${highlight.art}`} priority={priority} lazy={!priority} />
                        <ServiceIdentity name={highlight.brand} logo={visual?.logo} />
                      </div>
                    </div>
                    <h3 className="trend-title">{highlight.title}</h3>
                  </article>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
