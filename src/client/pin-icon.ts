/**
 * How a pin looks on a map: the standard drawing, or a larger one with the DM's own
 * picture in its round window. Either way its tip touches the pinned spot.
 */
import Leaflet from 'leaflet';
import { pinImageUrl } from '../shared/api';

/** The size the pin is drawn at below. Showing it larger or smaller keeps its shape. */
const DRAWING_WIDTH = 28;
const DRAWING_HEIGHT = 38;

/** The pin's edge, for an SVG drawing of the size above. */
export const PIN_SHAPE = 'M14 37 C14 37 26 22 26 13 A12 12 0 0 0 2 13 C2 22 14 37 14 37 Z';

const STANDARD_WIDTH = 28;
const WITH_PICTURE_WIDTH = 56;

/**
 * The mouse also finds the pin just below its tip. A hidden pin then comes up when the
 * mouse is over the city drawn on the map, not only above it.
 */
const REACH_BELOW_TIP = 14;

export function pinIcon(isSelected: boolean, image?: string): Leaflet.DivIcon {
  const width = image ? WITH_PICTURE_WIDTH : STANDARD_WIDTH;
  const height = (width / DRAWING_WIDTH) * DRAWING_HEIGHT;
  return Leaflet.divIcon({
    className: isSelected ? 'map-pin map-pin--selected' : 'map-pin',
    html: `
      <svg viewBox="0 0 ${DRAWING_WIDTH} ${DRAWING_HEIGHT}" width="${width}" height="${height}"
        aria-hidden="true">
        <path d="${PIN_SHAPE}" />
        ${image ? pictureWindow(image) : '<circle cx="14" cy="13" r="4.5" />'}
      </svg>`,
    iconSize: [width, height + REACH_BELOW_TIP],
    iconAnchor: [width / 2, height],
    tooltipAnchor: [0, -height],
  });
}

/** If the picture's file is missing, the browser's broken-picture sign shows here instead. */
function pictureWindow(image: string): string {
  return `
    <circle cx="14" cy="13" r="10" />
    <image class="map-pin__picture" href="${pinImageUrl(image)}" x="4" y="3" width="20" height="20" />`;
}
