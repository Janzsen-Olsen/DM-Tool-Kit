/**
 * Which screen is open, kept in the page address. The address holds the whole trail of
 * maps from the top down, as in `#/maps/<world>/<region>/<city>`, and the last one is
 * open. That makes the browser's back button work, and a refresh keeps the way back up.
 */
import { useSyncExternalStore } from 'react';

const MAP_ADDRESS = '#/maps/';

export const HOME_ADDRESS = '#/';

/** The address of a map, reached through the maps in `above` (highest first), if any. */
export function mapAddress(id: string, above: string[] = []): string {
  // Going to a map that is already above goes back up to it, so trails never loop.
  const loopStart = above.indexOf(id);
  const kept = loopStart === -1 ? above : above.slice(0, loopStart);
  return MAP_ADDRESS + [...kept, id].join('/');
}

export function goToMap(id: string, above?: string[]): void {
  window.location.hash = mapAddress(id, above);
}

/** The map ids in an address, highest first. Empty on the home screen. */
export function trailFromAddress(address: string): string[] {
  if (!address.startsWith(MAP_ADDRESS)) return [];
  return address.slice(MAP_ADDRESS.length).split('/').filter(Boolean);
}

/** The trail of maps down to the open one, which is last. Empty on the home screen. */
export function useMapTrail(): string[] {
  return trailFromAddress(useSyncExternalStore(watchAddress, () => window.location.hash));
}

function watchAddress(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
