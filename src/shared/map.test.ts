import { describe, expect, it } from 'vitest';
import { fullSizeZoom, mapSchema } from './map';

const validMap = {
  formatVersion: 1,
  id: 'world-1a2b3c',
  title: 'World',
  image: 'world-1a2b3c.png',
  width: 8192,
  height: 6144,
  areas: [
    {
      id: 'area-1a2b3c4d',
      name: 'Northreach',
      shape: 'outline',
      points: [
        { x: 0, y: 0 },
        { x: 0.5, y: 0 },
        { x: 0.5, y: 0.25 },
      ],
    },
  ],
};

describe('mapSchema', () => {
  it('accepts a complete map file', () => {
    expect(mapSchema.parse(validMap)).toEqual(validMap);
  });

  it('accepts a map file saved before areas existed', () => {
    const olderMap = { ...validMap, areas: undefined };
    expect(mapSchema.parse(olderMap).areas).toEqual([]);
  });

  it('takes a pin with exactly one point', () => {
    const pin = { id: 'area-2', name: 'Riverton', shape: 'pin', points: [{ x: 0.3, y: 0.4 }] };
    expect(mapSchema.safeParse({ ...validMap, areas: [pin] }).success).toBe(true);
    const twoPoints = { ...pin, points: [...pin.points, ...pin.points] };
    expect(mapSchema.safeParse({ ...validMap, areas: [twoPoints] }).success).toBe(false);
  });

  it('refuses a pin picture that could point outside the pin-images folder', () => {
    const pin = { id: 'area-2', name: 'Riverton', shape: 'pin', points: [{ x: 0.3, y: 0.4 }] };
    const withImage = (image: string) => ({ ...validMap, areas: [{ ...pin, image }] });
    expect(mapSchema.safeParse(withImage('0123456789abcdef.webp')).success).toBe(true);
    expect(mapSchema.safeParse(withImage('../secrets.webp')).success).toBe(false);
  });

  it('refuses an area that lies outside the map', () => {
    const [area] = validMap.areas;
    const points = [{ x: 1.5, y: 0 }, ...(area?.points ?? [])];
    expect(mapSchema.safeParse({ ...validMap, areas: [{ ...area, points }] }).success).toBe(false);
  });

  it('refuses an id or image that could point outside the maps folder', () => {
    expect(mapSchema.safeParse({ ...validMap, id: '../secrets' }).success).toBe(false);
    expect(mapSchema.safeParse({ ...validMap, image: '../secrets.png' }).success).toBe(false);
  });
});

describe('fullSizeZoom', () => {
  it('is 0 for a map that fits in one tile', () => {
    expect(fullSizeZoom({ width: 200, height: 256 })).toBe(0);
  });

  it('goes up one level each time the longest side doubles', () => {
    expect(fullSizeZoom({ width: 257, height: 100 })).toBe(1);
    expect(fullSizeZoom({ width: 100, height: 8192 })).toBe(5);
    expect(fullSizeZoom({ width: 8193, height: 100 })).toBe(6);
  });
});
