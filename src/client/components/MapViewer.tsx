/**
 * Shows one map that can be dragged and zoomed.
 *
 * Leaflet does the work. It is made for maps of the Earth, so CRS.Simple tells it to
 * treat this one as a flat picture instead. Leaflet manages its own part of the page,
 * so it is started and stopped in an effect rather than drawn by React.
 */
import Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { tileUrl } from '../../shared/api';
import { fullSizeZoom, TILE_SIZE, type MapFile } from '../../shared/map';

/** How many levels past full size the DM may zoom in. Each level doubles the size. */
const EXTRA_ZOOM_LEVELS = 2;

export function MapViewer({ map }: { map: MapFile }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;

    const fullZoom = fullSizeZoom(map);
    const viewer = Leaflet.map(container.current, {
      crs: Leaflet.CRS.Simple,
      attributionControl: false,
      zoomSnap: 0.25,
      maxZoom: fullZoom + EXTRA_ZOOM_LEVELS,
    });
    const edges = Leaflet.latLngBounds(
      viewer.unproject([0, map.height], fullZoom),
      viewer.unproject([map.width, 0], fullZoom),
    );

    Leaflet.tileLayer(tileUrl(map.id, '{z}', '{y}', '{x}'), {
      tileSize: TILE_SIZE,
      maxNativeZoom: fullZoom,
      maxZoom: fullZoom + EXTRA_ZOOM_LEVELS,
      bounds: edges,
      noWrap: true,
    }).addTo(viewer);

    // Zooming out stops once the whole map fits, which depends on the window's size.
    const limitZoomOut = () => viewer.setMinZoom(viewer.getBoundsZoom(edges));
    viewer.fitBounds(edges);
    viewer.setMaxBounds(edges);
    limitZoomOut();
    viewer.on('resize', limitZoomOut);

    return () => {
      viewer.remove();
    };
  }, [map]);

  return <div ref={container} className="map-viewer" role="region" aria-label={map.title} />;
}
