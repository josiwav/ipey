import type { CSSProperties } from 'react';
import { serviceVisual } from '../../data/visualAssets';
import { ArtworkBackground } from './ArtworkBackground';
import { ServiceIdentity } from './ServiceIdentity';

export function ServiceArtwork({ id, name, priority = false, compact = false }: { id: string; name: string; priority?: boolean; compact?: boolean }) {
  const visual = serviceVisual(id);
  if (!visual) return <ServiceIdentity name={name} />;

  return (
    <span className="service-artwork" style={{ '--focus': visual.focus, '--tone': visual.tone } as CSSProperties}>
      <ArtworkBackground src={(compact && visual.cardArt) || visual.art} mobileSrc={visual.mobileArt} priority={priority} lazy={!priority} />
      <ServiceIdentity name={name} logo={visual.logo} />
    </span>
  );
}
