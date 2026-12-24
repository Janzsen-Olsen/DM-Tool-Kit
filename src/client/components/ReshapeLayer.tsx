/** Draws the area the DM is reshaping: an outline with corners to drag, or a pin to drag. */
import Leaflet from 'leaflet';
import { useEffect, useEffectEvent } from 'react';
import type { Area, AreaLook, MapFile, MapPoint } from '../../shared/map';
import { areaOutline } from '../area-outline';
import { fromLeaflet, toLeaflet } from '../map-position';
import { addCorner, halfway, moveCorner, removeCorner } from '../outline';
import { pinIcon } from '../pin-icon';

/** Closer corners than this, in screen pixels, have no dot between them until zoomed in. */
const ROOM_FOR_A_DOT = 36;

interface ReshapeLayerProps {
  viewer: Leaflet.Map;
  map: MapFile;
  /** The area as it looks so far. Nothing is saved yet. */
  area: Area;
  onChange: (points: MapPoint[]) => void;
}

export function ReshapeLayer({ viewer, map, area, onChange }: ReshapeLayerProps) {
  const handleChange = useEffectEvent(onChange);

  useEffect(() => {
    const layer = Leaflet.layerGroup().addTo(viewer);

    function draw() {
      layer.clearLayers();
      if (area.shape === 'pin') drawPin();
      else drawOutline(area.points, area);
    }

    function drawPin() {
      const [spot] = area.points;
      if (!spot) return;
      const pin = Leaflet.marker(toLeaflet(viewer, map, spot), {
        icon: pinIcon(true, area.shape === 'pin' ? area.image : undefined),
        draggable: true,
      }).addTo(layer);
      pin.on('dragend', () => handleChange([fromLeaflet(viewer, map, pin.getLatLng())]));
    }

    function drawOutline(points: MapPoint[], look: AreaLook) {
      const outline = areaOutline(toPositions(points), look, {
        className: 'map-area map-area--selected',
        interactive: false,
      }).addTo(layer);

      /** Adds something to drag. `reshape` gives the outline for wherever it is dragged to. */
      function addHandle(
        start: MapPoint,
        className: string,
        reshape: (point: MapPoint) => MapPoint[],
      ) {
        const handle = Leaflet.marker(toLeaflet(viewer, map, start), {
          icon: Leaflet.divIcon({ className, iconSize: [24, 24] }),
          draggable: true,
          keyboard: false,
        }).addTo(layer);
        const reshaped = () => reshape(fromLeaflet(viewer, map, handle.getLatLng()));
        handle.on('drag', () => outline.setLatLngs(toPositions(reshaped())));
        handle.on('dragend', () => handleChange(reshaped()));
        return handle;
      }

      points.forEach((corner, index) => {
        const next = points[(index + 1) % points.length] ?? corner;
        if (distanceOnScreen(corner, next) >= ROOM_FOR_A_DOT) {
          addHandle(halfway(corner, next), 'reshape-handle reshape-handle--new', (point) =>
            addCorner(points, index, point),
          );
        }
      });
      // Added last, so a corner stays on top of the dots beside it.
      points.forEach((corner, index) => {
        addHandle(corner, 'reshape-handle', (point) => moveCorner(points, index, point)).on(
          'dblclick',
          () => handleChange(removeCorner(points, index)),
        );
      });
    }

    function toPositions(points: MapPoint[]) {
      return points.map((point) => toLeaflet(viewer, map, point));
    }

    function distanceOnScreen(a: MapPoint, b: MapPoint) {
      const [from, to] = [a, b].map((point) =>
        viewer.latLngToContainerPoint(toLeaflet(viewer, map, point)),
      );
      return from && to ? from.distanceTo(to) : 0;
    }

    draw();
    viewer.on('zoomend', draw);
    return () => {
      viewer.off('zoomend', draw);
      layer.remove();
    };
  }, [viewer, map, area]);

  return null;
}
