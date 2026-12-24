/**
 * Which screen is open, kept in the page address (`#/maps/<id>`). That makes the
 * browser's back button work, and a refresh stays on the same map.
 */
import { useSyncExternalStore } from 'react';

const MAP_ADDRESS = '#/maps/';

export const HOME_ADDRESS = '#/';

export function mapAddress(id: string): string {
  return `${MAP_ADDRESS}${id}`;
}

export function goToMap(id: string): void {
  window.location.hash = mapAddress(id);
}

/** The id of the open map, or undefined on the home screen. */
export function useOpenMapId(): string | undefined {
  const address = useSyncExternalStore(watchAddress, () => window.location.hash);
  return address.startsWith(MAP_ADDRESS) ? address.slice(MAP_ADDRESS.length) : undefined;
}

function watchAddress(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
