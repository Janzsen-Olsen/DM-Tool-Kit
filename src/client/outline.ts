/** Small helpers for outlines: the traced borders of areas on a map. */
import type { Area, MapPoint } from '../shared/map';

/**
 * Puts the largest areas first. They are drawn in this order, so a city stays on top of
 * the kingdom around it and can still be clicked, whichever was drawn first.
 */
export function largestFirst(areas: Area[]): Area[] {
  return [...areas].sort((a, b) => outlineSize(b.points) - outlineSize(a.points));
}

/** How much of the map an outline covers: 1 is all of it. (The "shoelace formula".) */
export function outlineSize(points: MapPoint[]): number {
  let doubled = 0;
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length] ?? point;
    doubled += point.x * next.y - next.x * point.y;
  });
  return Math.abs(doubled) / 2;
}

/** Makes an id for a new area, such as "area-1a2b3c4d". */
export function newAreaId(): string {
  // Not crypto.randomUUID: browsers block it when the app is opened from another computer.
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `area-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}
