/**
 * Converts between the two ways of saying where something is on a map: our own
 * `MapPoint` (a share of the width and height) and the positions Leaflet uses.
 */
import type { LatLng, Map as LeafletMap } from 'leaflet';
import { fullSizeZoom, type MapFile, type MapPoint } from '../shared/map';

export function toLeaflet(viewer: LeafletMap, map: MapFile, point: MapPoint): LatLng {
  return viewer.unproject([point.x * map.width, point.y * map.height], fullSizeZoom(map));
}

/** A click just outside the map counts as a click on its edge. */
export function fromLeaflet(viewer: LeafletMap, map: MapFile, position: LatLng): MapPoint {
  const pixel = viewer.project(position, fullSizeZoom(map));
  return { x: shareOf(pixel.x, map.width), y: shareOf(pixel.y, map.height) };
}

/** Six decimals is finer than one pixel on any map, and keeps the map file readable. */
function shareOf(pixels: number, total: number): number {
  return Number(Math.min(1, Math.max(0, pixels / total)).toFixed(6));
}
