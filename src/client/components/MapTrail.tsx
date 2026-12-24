/** The way back up: a link to the folder the first map is in, one to each map above, then the open one's name. */
import type { MapListResponse } from '../../shared/api';
import { folderOfMap } from '../../shared/folders';
import { TOP_LEVEL_NAME } from '../folder-view';
import { folderAddress, mapAddress } from '../navigation';

interface MapTrailProps {
  /** The id of the open map. */
  mapId: string;
  /** The ids of the maps above the open one, highest first. */
  above: string[];
  /** Every map and folder in the campaign, or undefined while the list is loading. */
  library: MapListResponse | undefined;
  /** The open map's title, or undefined until it has loaded. */
  title: string | undefined;
}

export function MapTrail({ mapId, above, library, title }: MapTrailProps) {
  const folderId = library ? folderOfMap(library, above[0] ?? mapId) : null;
  const folder = library?.folders.find((each) => each.id === folderId);

  return (
    <nav className="map-trail" aria-label="Way back up">
      <a className="map-trail__link" href={folderAddress(folderId)}>
        ← {folder?.name ?? TOP_LEVEL_NAME}
      </a>
      {above.map((id, index) => {
        const map = library?.maps.find((each) => each.id === id);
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
