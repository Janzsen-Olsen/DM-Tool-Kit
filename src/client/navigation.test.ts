import { describe, expect, it } from 'vitest';
import { mapAddress, trailFromAddress } from './navigation';

describe('mapAddress', () => {
  it('remembers the maps above, so there is a way back up', () => {
    const address = mapAddress('city', ['world', 'region']);
    expect(address).toBe('#/maps/world/region/city');
    expect(trailFromAddress(address)).toEqual(['world', 'region', 'city']);
  });

  it('goes back up instead of looping when the map is already above', () => {
    expect(mapAddress('world', ['world', 'region'])).toBe('#/maps/world');
    expect(mapAddress('region', ['world', 'region', 'city'])).toBe('#/maps/world/region');
  });
});

describe('trailFromAddress', () => {
  it('is empty on the home screen', () => {
    expect(trailFromAddress('')).toEqual([]);
    expect(trailFromAddress('#/')).toEqual([]);
    expect(trailFromAddress('#/maps/')).toEqual([]);
  });
});
