/** The campaign's list of maps, with a button to add another. */
import { useMaps } from '../api';
import { mapAddress } from '../navigation';
import { AddMapButton } from './AddMapButton';
import { LogoMark } from './LogoMark';
import { MapThumbnail } from './MapThumbnail';

export function MapsPanel() {
  const list = useMaps();
  const maps = list.status === 'loaded' ? list.data.maps : [];
  const problems = list.status === 'loaded' ? list.data.problems : [];

  return (
    <section className="panel" aria-labelledby="maps-heading">
      <header className="panel__header">
        <h2 id="maps-heading" className="panel__title">
          Maps
        </h2>
        <AddMapButton />
      </header>

      {list.status === 'failed' && (
        <p className="notice notice--error" role="alert">
          {list.error.message}
        </p>
      )}
      {problems.map((problem) => (
        <p key={problem} className="notice notice--error">
          {problem}
        </p>
      ))}

      {list.status === 'loaded' && maps.length === 0 && (
        <div className="empty-state">
          <div className="empty-state__icon">
            <LogoMark size={40} />
          </div>
          <p className="empty-state__title">No maps yet</p>
          <p className="empty-state__text">
            Export a map from Wonderdraft or Dungeondraft as an image, then choose “Add map”.
          </p>
        </div>
      )}

      {maps.length > 0 && (
        <ul className="map-list">
          {maps.map((map) => (
            <li key={map.id}>
              <a className="map-list__link" href={mapAddress(map.id)}>
                <MapThumbnail map={map} />
                <span className="map-list__title">{map.title}</span>
                <span className="map-list__size">
                  {map.width.toLocaleString()} × {map.height.toLocaleString()} px
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
