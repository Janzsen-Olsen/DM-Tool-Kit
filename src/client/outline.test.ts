import { describe, expect, it } from 'vitest';
import { areaSchema, type Area, type MapPoint } from '../shared/map';
import { addCorner, largestFirst, newAreaId, outlineSize, removeCorner } from './outline';

function square(side: number): MapPoint[] {
  return [
    { x: 0, y: 0 },
    { x: side, y: 0 },
    { x: side, y: side },
    { x: 0, y: side },
  ];
}

function area(name: string, points: MapPoint[]): Area {
  return { id: newAreaId(), name, shape: 'outline', points };
}

describe('outlineSize', () => {
  it('is the same whichever way round the outline was drawn', () => {
    expect(outlineSize(square(0.5))).toBeCloseTo(0.25);
    expect(outlineSize(square(0.5).reverse())).toBeCloseTo(0.25);
  });
});

describe('largestFirst', () => {
  it('puts a city after the kingdom around it, so the city can be clicked', () => {
    const city = area('City', square(0.1));
    const kingdom = area('Kingdom', square(0.8));
    expect(largestFirst([city, kingdom])).toEqual([kingdom, city]);
  });
});

describe('addCorner', () => {
  const corner = { x: 0.2, y: 0.9 };

  it('puts the new corner after the one before it on the border', () => {
    const [first, ...rest] = square(1);
    expect(addCorner(square(1), 0, corner)).toEqual([first, corner, ...rest]);
  });

  it('can add one between the last corner and the first', () => {
    expect(addCorner(square(1), 3, corner)).toEqual([...square(1), corner]);
  });
});

describe('removeCorner', () => {
  it('removes a corner, but never leaves fewer than three', () => {
    const triangle = removeCorner(square(1), 0);
    expect(triangle).toEqual(square(1).slice(1));
    expect(removeCorner(triangle, 0)).toEqual(triangle);
  });
});

describe('newAreaId', () => {
  it('makes an id the map file accepts', () => {
    expect(areaSchema.safeParse(area('City', square(0.1))).success).toBe(true);
  });
});
