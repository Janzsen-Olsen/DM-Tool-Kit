/** The way back up: a link to all maps and to each map above the open one, then its name. */
import type { MapFile } from '../../shared/map';
import { HOME_ADDRESS, mapAddress } from '../navigation';

interface MapTrailProps {
  /** The ids of the maps above the open one, highest first. */
  above: string[];
  /** Every map in the campaign, or undefined while the list is loading. */
  allMaps: MapFile[] | undefined;
  /** The open map's title, or undefined until it has loaded. */
  title: string | undefined;
}

export function MapTrail({ above, allMaps, title }: MapTrailProps) {
  return (
    <nav className="map-trail" aria-label="Way back up">
      <a className="map-trail__link" href={HOME_ADDRESS}>
        ← All maps
      </a>
      {above.map((id, index) => {
        const map = allMaps?.find((each) => each.id === id);
        if (!map) return null; // Still loading, or deleted since.
        return (
          <a key={id} className="map-trail__link" href={mapAddress(id, above.slice(0, index))}>
            {map.title}
          </a>
        );
      })}
      {title && <h1 className="map-trail__title">{title}</h1>}
    </nav>
  );
}
