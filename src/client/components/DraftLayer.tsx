/** Draws the area the DM is adding, before it is saved: an outline or a pin. */
import Leaflet from 'leaflet';
import { useEffect, useEffectEvent } from 'react';
import { MIN_OUTLINE_POINTS, type Area, type MapFile, type MapPoint } from '../../shared/map';
import { toLeaflet } from '../map-position';
import { pinIcon } from '../pin-icon';

/** The area being added. */
export interface AreaDraft {
  shape: Area['shape'];
  points: MapPoint[];
  /** True once the outline is joined up, or the pin is placed, and it only needs a name. */
  isPlaced: boolean;
}

interface DraftLayerProps {
  viewer: Leaflet.Map;
  map: MapFile;
  draft: AreaDraft;
  /** Called when the DM clicks the first point again to finish. */
  onClose: () => void;
}

export function DraftLayer({ viewer, map, draft, onClose }: DraftLayerProps) {
  const handleClose = useEffectEvent(onClose);

  useEffect(() => {
    const corners = draft.points.map((point) => toLeaflet(viewer, map, point));
    const [first, last] = [corners.at(0), corners.at(-1)];
    if (!first || !last) return;

    const layer = Leaflet.layerGroup().addTo(viewer);
    const removeLayer = () => {
      layer.remove();
    };
    if (draft.shape === 'pin') {
      Leaflet.marker(first, { icon: pinIcon(true), interactive: false }).addTo(layer);
      return removeLayer;
    }
    if (draft.isPlaced) {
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
