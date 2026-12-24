/** The screen for one open map: a slim bar with the way back up, and the map below it. */
import { useMap, useMaps } from '../api';
import { goToMap } from '../navigation';
import { MapTrail } from './MapTrail';
import { MapWorkspace } from './MapWorkspace';
import { StatusPanel } from './StatusPanel';

interface MapScreenProps {
  mapId: string;
  /** The ids of the maps the DM came through to get here, highest first. */
  above: string[];
}

export function MapScreen({ mapId, above }: MapScreenProps) {
  const map = useMap(mapId);
  const { list } = useMaps();
  const library = list.status === 'loaded' ? list.data : undefined;

  return (
    <div className="map-screen">
      <header className="map-screen__bar">
        <MapTrail
          mapId={mapId}
          above={above}
          library={library}
          title={map.status === 'loaded' ? map.data.title : undefined}
        />
      </header>
      {map.status === 'loading' && <StatusPanel title="Opening map…" />}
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
          onOpenMap={(id) => goToMap(id, [...above, mapId])}
        />
      )}
    </div>
  );
}
