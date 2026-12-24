/**
 * The screen for one open map: a slim bar with the way back up, and the map below it. In
 * show mode only the map is left.
 */
import { useMap, useMaps } from '../api';
import { goToMap, goUpFrom } from '../navigation';
import { useWayBackUp } from '../show-mode';
import { MapTrail } from './MapTrail';
import { MapWorkspace } from './MapWorkspace';
import { StatusPanel } from './StatusPanel';

interface MapScreenProps {
  mapId: string;
  /** The ids of the maps the DM came through to get here, highest first. */
  above: string[];
  /** True in show mode, when only the map is on screen. */
  isShowing: boolean;
}

export function MapScreen({ mapId, above, isShowing }: MapScreenProps) {
  const map = useMap(mapId);
  const { list } = useMaps();
  const library = list.status === 'loaded' ? list.data : undefined;
  useWayBackUp(isShowing, () => goUpFrom(above));

  return (
    <div className="map-screen" data-showing={isShowing}>
      <header className="map-screen__bar">
        <MapTrail
          mapId={mapId}
          above={above}
          library={library}
          title={map.status === 'loaded' ? map.data.title : undefined}
        />
      </header>
      {map.status === 'loading' && !isShowing && <StatusPanel title="Opening map…" />}
      {map.status === 'failed' && (
        <StatusPanel
          tone="error"
          title="The map could not be opened"
          message={map.error.message}
          details={map.error.problems}
        />
      )}
      {map.status === 'loaded' && (
        <MapWorkspace
          initialMap={map.data}
          library={library}
          isShowing={isShowing}
          onOpenMap={(id) => goToMap(id, [...above, mapId])}
        />
      )}
    </div>
  );
}
