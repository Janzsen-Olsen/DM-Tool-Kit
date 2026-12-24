/** Small helpers for outlines: the traced borders of areas on a map. */
import { MIN_OUTLINE_POINTS, type Area, type MapPoint } from '../shared/map';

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

export function moveCorner(points: MapPoint[], index: number, to: MapPoint): MapPoint[] {
  return points.with(index, to);
}

/** Adds a corner on the border between corner `index` and the one after it. */
export function addCorner(points: MapPoint[], index: number, corner: MapPoint): MapPoint[] {
  return points.toSpliced(index + 1, 0, corner);
}

/** Changes nothing if the outline would have too few corners left. */
export function removeCorner(points: MapPoint[], index: number): MapPoint[] {
  return points.length > MIN_OUTLINE_POINTS ? points.toSpliced(index, 1) : points;
}

export function halfway(a: MapPoint, b: MapPoint): MapPoint {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** Makes an id for a new area, such as "area-1a2b3c4d". */
export function newAreaId(): string {
  // Not crypto.randomUUID: browsers block it when the app is opened from another computer.
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `area-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}
