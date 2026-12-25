/** Draws a map's saved areas on top of it. Hovering shows the name; clicks are passed on. */
import Leaflet from 'leaflet';
import { useEffect, useEffectEvent } from 'react';
import type { Area, MapFile } from '../../shared/map';
import { areaOutline } from '../area-outline';
import { toLeaflet } from '../map-position';
import { largestFirst } from '../outline';
import { pinIcon } from '../pin-icon';

interface AreaLayerProps {
  viewer: Leaflet.Map;
  map: MapFile;
  selectedAreaId: string | undefined;
  /** An area to leave out, because it is being reshaped and is drawn by `ReshapeLayer`. */
  hiddenAreaId: string | undefined;
  /** False while an area is being added or reshaped, so clicks reach the map underneath. */
  isClickable: boolean;
  onAreaClick: (areaId: string) => void;
}

export function AreaLayer({
  viewer,
  map,
  selectedAreaId,
  hiddenAreaId,
  isClickable,
  onAreaClick,
}: AreaLayerProps) {
  const handleClick = useEffectEvent(onAreaClick);

  useEffect(() => {
    const layer = Leaflet.layerGroup();
    for (const area of largestFirst(map.areas)) {
      if (area.id === hiddenAreaId) continue;
      const isSelected = area.id === selectedAreaId;
      createShape(viewer, map, area, isSelected, isClickable)
        // Leaflet reads text as HTML, so the name goes in as plain text instead.
        .bindTooltip(() => document.createTextNode(area.name) as unknown as HTMLElement, {
          sticky: area.shape === 'outline', // Follows the mouse around a large area.
          direction: area.shape === 'pin' ? 'top' : 'auto',
          className: 'map-area-name',
        })
        .on('click', () => handleClick(area.id))
        .addTo(layer);
    }
    layer.addTo(viewer);
    return () => {
      layer.remove();
    };
  }, [viewer, map, selectedAreaId, hiddenAreaId, isClickable]);

  return null;
}

function createShape(
  viewer: Leaflet.Map,
  map: MapFile,
  area: Area,
  isSelected: boolean,
  isClickable: boolean,
): Leaflet.Polygon | Leaflet.Marker {
  const positions = area.points.map((point) => toLeaflet(viewer, map, point));
  const [spot] = positions;
  if (area.shape === 'pin' && spot) {
    return Leaflet.marker(spot, {
      icon: pinIcon(isSelected, area.image),
      alt: area.name,
      interactive: isClickable,
      keyboard: isClickable,
    });
  }
  return areaOutline(positions, area.shape === 'outline' ? area : {}, {
    className: isSelected ? 'map-area map-area--selected' : 'map-area',
    interactive: isClickable,
    bubblingMouseEvents: false, // A click on an area is not also a click on the map.
  });
}
