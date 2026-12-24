/**
 * Shows one map that can be dragged and zoomed, with its areas on top.
 *
 * Leaflet does the work. It is made for maps of the Earth, so CRS.Simple tells it to
 * treat this one as a flat picture instead. Leaflet manages its own part of the page,
 * so it is started and stopped with that part rather than drawn by React.
 */
import Leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { tileUrl } from '../../shared/api';
import { fullSizeZoom, TILE_SIZE, type Area, type MapFile, type MapPoint } from '../../shared/map';
import { fromLeaflet } from '../map-position';
import { AreaLayer } from './AreaLayer';
import { DraftLayer, type AreaDraft } from './DraftLayer';
import { ReshapeLayer } from './ReshapeLayer';

/** How many levels past full size the DM may zoom in. Each level doubles the size. */
const EXTRA_ZOOM_LEVELS = 2;

interface MapViewerProps {
  map: MapFile;
  selectedAreaId: string | undefined;
  /** False hides the areas until the mouse is over one. They can be clicked either way. */
  areasShown: boolean;
  /** The area being added, if any. */
  draft: AreaDraft | undefined;
  /** The area being reshaped or moved, if any, as it looks so far. */
  reshaping: Area | undefined;
  onAreaClick: (areaId: string) => void;
  /** Called for a click on the map itself, not on an area. */
  onMapClick: (point: MapPoint) => void;
  /** Called when the DM joins up the outline being traced. */
  onDraftClose: () => void;
  /** Called when the DM lets go of a corner or pin that was dragged. */
  onReshape: (points: MapPoint[]) => void;
}

export function MapViewer({
  map,
  selectedAreaId,
  areasShown,
  draft,
  reshaping,
  onAreaClick,
  onMapClick,
  onDraftClose,
  onReshape,
}: MapViewerProps) {
  const [viewer, setViewer] = useState<Leaflet.Map>();
  const isPlacing = draft !== undefined && !draft.isPlaced;

  // Depends only on the picture, so saving an area does not reset the DM's zoom.
  const { id, width, height } = map;
  const startViewer = useCallback(
    (container: HTMLDivElement) => {
      const started = createViewer(container, { id, width, height });
      setViewer(started);
      return () => {
        setViewer(undefined);
        started.remove();
      };
    },
    [id, width, height],
  );

  const handleMapClick = useEffectEvent((event: Leaflet.LeafletMouseEvent) => {
    if (viewer) onMapClick(fromLeaflet(viewer, map, event.latlng));
  });
  useEffect(() => {
    if (!viewer) return;
    const listener = (event: Leaflet.LeafletMouseEvent) => handleMapClick(event);
    viewer.on('click', listener);
    return () => {
      viewer.off('click', listener);
    };
  }, [viewer]);

  // Two quick clicks while tracing are two points, not a zoom.
  useEffect(() => {
    if (!viewer || !isPlacing) return;
    viewer.doubleClickZoom.disable();
    return () => {
      viewer.doubleClickZoom.enable();
    };
  }, [viewer, isPlacing]);

  return (
    <>
      <div
        ref={startViewer}
        className="map-viewer"
        data-placing={isPlacing}
        data-areas-shown={areasShown}
        role="region"
        aria-label={map.title}
      />
      {viewer && (
        <AreaLayer
          viewer={viewer}
          map={map}
          selectedAreaId={selectedAreaId}
          hiddenAreaId={reshaping?.id}
          isClickable={!draft && !reshaping}
          onAreaClick={onAreaClick}
        />
      )}
      {viewer && draft && (
        <DraftLayer viewer={viewer} map={map} draft={draft} onClose={onDraftClose} />
      )}
      {viewer && reshaping && (
        <ReshapeLayer viewer={viewer} map={map} area={reshaping} onChange={onReshape} />
      )}
    </>
  );
}

/** Starts Leaflet with the map's tiles, zoomed out so the whole map fits. */
function createViewer(
  container: HTMLDivElement,
  picture: Pick<MapFile, 'id' | 'width' | 'height'>,
): Leaflet.Map {
  const fullZoom = fullSizeZoom(picture);
  const viewer = Leaflet.map(container, {
    crs: Leaflet.CRS.Simple,
    attributionControl: false,
    trackResize: false, // Leaflet only notices the window changing size; see below.
    zoomSnap: 0.25,
    maxZoom: fullZoom + EXTRA_ZOOM_LEVELS,
  });
  const edges = Leaflet.latLngBounds(
    viewer.unproject([0, picture.height], fullZoom),
    viewer.unproject([picture.width, 0], fullZoom),
  );

  Leaflet.tileLayer(tileUrl(picture.id, '{z}', '{y}', '{x}'), {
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

  // The map's space also changes when show mode hides the bar above it.
  const sizeWatcher = new ResizeObserver(() => viewer.invalidateSize());
  sizeWatcher.observe(container);
  viewer.on('unload', () => sizeWatcher.disconnect());
  return viewer;
}
