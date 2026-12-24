/** How a saved outline looks on a map: its border and shading, in the DM's own color if set. */
import Leaflet from 'leaflet';
import type { AreaLook } from '../shared/map';

/** How strong the shading is until the DM chooses. `areas.css` has the same number. */
export const STANDARD_SHADING = 0.12;

/**
 * The color and shading are passed on to `areas.css`, which decides when they show. The
 * shape has no part of the page to put them on until it is added to the map.
 */
export function areaOutline(
  positions: Leaflet.LatLng[],
  look: AreaLook,
  options: Leaflet.PolylineOptions,
): Leaflet.Polygon {
  const outline = Leaflet.polygon(positions, options);
  outline.on('add', () => {
    const { style } = outline.getElement() as SVGElement;
    if (look.color) style.setProperty('--area-color', look.color);
    if (look.shading !== undefined) style.setProperty('--area-shading', String(look.shading));
  });
  return outline;
}
