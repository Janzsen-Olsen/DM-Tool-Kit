/** Draws the outline the DM is tracing, before it is saved. */
import Leaflet from 'leaflet';
import { useEffect, useEffectEvent } from 'react';
import { MIN_OUTLINE_POINTS, type MapFile, type MapPoint } from '../../shared/map';
import { toLeaflet } from '../map-position';

/** The outline being traced. */
export interface OutlineDraft {
  points: MapPoint[];
  /** True once the outline is joined up and only needs a name. */
  isClosed: boolean;
}

interface OutlineDraftLayerProps {
  viewer: Leaflet.Map;
  map: MapFile;
  draft: OutlineDraft;
  /** Called when the DM clicks the first point again to finish. */
  onClose: () => void;
}

export function OutlineDraftLayer({ viewer, map, draft, onClose }: OutlineDraftLayerProps) {
  const handleClose = useEffectEvent(onClose);

  useEffect(() => {
    const corners = draft.points.map((point) => toLeaflet(viewer, map, point));
    const [first, last] = [corners.at(0), corners.at(-1)];
    if (!first || !last) return;

    const layer = Leaflet.layerGroup().addTo(viewer);
    const removeLayer = () => {
      layer.remove();
    };
    if (draft.isClosed) {
      Leaflet.polygon(corners, {
        className: 'map-area map-area--selected',
        interactive: false,
      }).addTo(layer);
      return removeLayer;
    }

    Leaflet.polyline(corners, { className: 'outline-draft', interactive: false }).addTo(layer);
    const lineToMouse = Leaflet.polyline([last], {
      className: 'outline-draft outline-draft--next',
      interactive: false,
    }).addTo(layer);
    for (const corner of corners.slice(1)) {
      Leaflet.circleMarker(corner, {
        className: 'outline-draft__point',
        radius: 3,
        interactive: false,
      }).addTo(layer);
    }
    const canClose = corners.length >= MIN_OUTLINE_POINTS;
    Leaflet.circleMarker(first, {
      className: 'outline-draft__point outline-draft__point--first',
      radius: canClose ? 8 : 4,
      interactive: canClose,
      bubblingMouseEvents: false, // Finishing must not also add a point.
    })
      .on('click', () => handleClose())
      .addTo(layer);

    const followMouse = (event: Leaflet.LeafletMouseEvent) => {
      lineToMouse.setLatLngs([last, event.latlng]);
    };
    viewer.on('mousemove', followMouse);
    return () => {
      viewer.off('mousemove', followMouse);
      removeLayer();
    };
  }, [viewer, map, draft]);

  return null;
}
