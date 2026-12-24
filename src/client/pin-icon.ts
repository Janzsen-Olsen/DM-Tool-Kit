/** The picture used for a pin on a map. Its tip touches the pinned spot. */
import Leaflet from 'leaflet';

const PIN_WIDTH = 28;
const PIN_HEIGHT = 38;

/**
 * The mouse also finds the pin just below its tip. A hidden pin then comes up when the
 * mouse is over the city drawn on the map, not only above it.
 */
const REACH_BELOW_TIP = 14;

const PIN_DRAWING = `
  <svg viewBox="0 0 28 38" width="${PIN_WIDTH}" height="${PIN_HEIGHT}" aria-hidden="true">
    <path d="M14 37 C14 37 26 22 26 13 A12 12 0 0 0 2 13 C2 22 14 37 14 37 Z" />
    <circle cx="14" cy="13" r="4.5" />
  </svg>`;

export function pinIcon(isSelected: boolean): Leaflet.DivIcon {
  return Leaflet.divIcon({
    className: isSelected ? 'map-pin map-pin--selected' : 'map-pin',
    html: PIN_DRAWING,
    iconSize: [PIN_WIDTH, PIN_HEIGHT + REACH_BELOW_TIP],
    iconAnchor: [PIN_WIDTH / 2, PIN_HEIGHT],
    tooltipAnchor: [0, -PIN_HEIGHT],
  });
}
