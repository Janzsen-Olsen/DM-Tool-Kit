/** The screen for one open map: a slim bar with the way back, and the map below it. */
import { useMap } from '../api';
import { HOME_ADDRESS } from '../navigation';
import { MapWorkspace } from './MapWorkspace';
import { StatusPanel } from './StatusPanel';

export function MapScreen({ mapId }: { mapId: string }) {
  const map = useMap(mapId);

  return (
    <div className="map-screen">
      <header className="map-screen__bar">
        <a className="map-screen__back" href={HOME_ADDRESS}>
          ← All maps
        </a>
        {map.status === 'loaded' && <h1 className="map-screen__title">{map.data.title}</h1>}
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
      {map.status === 'loaded' && <MapWorkspace initialMap={map.data} />}
    </div>
  );
}
