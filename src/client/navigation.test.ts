import { describe, expect, it } from 'vitest';
import {
  addressAbove,
  folderAddress,
  folderFromAddress,
  mapAddress,
  trailFromAddress,
} from './navigation';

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

describe('addressAbove', () => {
  it('leads to the map one level up, keeping the way further up', () => {
    expect(addressAbove(['world', 'region'])).toBe('#/maps/world/region');
    expect(addressAbove(['world'])).toBe('#/maps/world');
  });

  it('leads nowhere from the highest map', () => {
    expect(addressAbove([])).toBeUndefined();
  });
});

describe('trailFromAddress', () => {
  it('is empty on the home screen', () => {
    expect(trailFromAddress('')).toEqual([]);
    expect(trailFromAddress('#/')).toEqual([]);
    expect(trailFromAddress('#/maps/')).toEqual([]);
  });
});

describe('folderAddress', () => {
  it('leads to a folder, or to the top level', () => {
    expect(folderFromAddress(folderAddress('folder-1a2b'))).toBe('folder-1a2b');
    expect(folderFromAddress(folderAddress(null))).toBeNull();
  });

  it('is not mixed up with a map', () => {
    expect(folderFromAddress(mapAddress('world'))).toBeNull();
    expect(trailFromAddress(folderAddress('folder-1a2b'))).toEqual([]);
  });
});
