/** Draws a map's saved areas on top of it. Hovering shows the name and clicking selects. */
import Leaflet from 'leaflet';
import { useEffect, useEffectEvent } from 'react';
import type { MapFile } from '../../shared/map';
import { toLeaflet } from '../map-position';
import { largestFirst } from '../outline';

interface AreaLayerProps {
  viewer: Leaflet.Map;
  map: MapFile;
  selectedAreaId: string | undefined;
  /** False while an outline is being drawn, so clicks reach the map underneath. */
  isClickable: boolean;
  onAreaClick: (areaId: string) => void;
}

export function AreaLayer({
  viewer,
  map,
  selectedAreaId,
  isClickable,
  onAreaClick,
}: AreaLayerProps) {
  const handleClick = useEffectEvent(onAreaClick);

  useEffect(() => {
    const layer = Leaflet.layerGroup();
    for (const area of largestFirst(map.areas)) {
      const isSelected = area.id === selectedAreaId;
      const corners = area.points.map((point) => toLeaflet(viewer, map, point));
      Leaflet.polygon(corners, {
        className: isSelected ? 'map-area map-area--selected' : 'map-area',
        interactive: isClickable,
        bubblingMouseEvents: false, // A click on an area is not also a click on the map.
      })
        // Leaflet reads text as HTML, so the name goes in as plain text instead.
        .bindTooltip(() => document.createTextNode(area.name) as unknown as HTMLElement, {
          sticky: true,
          className: 'map-area-name',
        })
        .on('click', () => handleClick(area.id))
        .addTo(layer);
    }
    layer.addTo(viewer);
    return () => {
      layer.remove();
    };
  }, [viewer, map, selectedAreaId, isClickable]);

  return null;
}
