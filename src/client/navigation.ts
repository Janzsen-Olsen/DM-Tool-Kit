/**
 * Which screen is open, kept in the page address. The address holds the whole trail of
 * maps from the top down, as in `#/maps/<world>/<region>/<city>`, and the last one is
 * open. That makes the browser's back button work, and a refresh keeps the way back up.
 * The home screen's address holds the folder it shows, as in `#/folders/<id>`.
 */
import { useSyncExternalStore } from 'react';

const MAP_ADDRESS = '#/maps/';
const FOLDER_ADDRESS = '#/folders/';
const HOME_ADDRESS = '#/';

/** The address of a folder on the home screen. `null` is the top level. */
export function folderAddress(id: string | null): string {
  return id ? FOLDER_ADDRESS + id : HOME_ADDRESS;
}

/** The id of the folder an address shows. `null` is the top level. */
export function folderFromAddress(address: string): string | null {
  if (!address.startsWith(FOLDER_ADDRESS)) return null;
  return address.slice(FOLDER_ADDRESS.length) || null;
}

/** The id of the folder the home screen shows. `null` is the top level. */
export function useOpenFolder(): string | null {
  return folderFromAddress(useSyncExternalStore(watchAddress, () => window.location.hash));
}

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

/** Goes back up to the last map in `above`. On the highest map there is nowhere to go. */
export function goUpFrom(above: string[]): void {
  const address = addressAbove(above);
  if (address) window.location.hash = address;
}

/** The address of the last map in `above`, or undefined when there is none. */
export function addressAbove(above: string[]): string | undefined {
  const id = above.at(-1);
  return id && mapAddress(id, above.slice(0, -1));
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
