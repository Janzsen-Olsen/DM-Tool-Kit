import { describe, expect, it } from 'vitest';
import { areaSchema, type Area, type MapPoint } from '../shared/map';
import { largestFirst, newAreaId, outlineSize } from './outline';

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

describe('newAreaId', () => {
  it('makes an id the map file accepts', () => {
    expect(areaSchema.safeParse(area('City', square(0.1))).success).toBe(true);
  });
});
