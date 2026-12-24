/** Works out what the folder screens show. `null` always means the top level. */
import type { MapListResponse } from '../shared/api';
import { folderOfMap, folderPath, type Folder } from '../shared/folders';
import type { MapFile } from '../shared/map';

/** What the top level is called on screen. */
export const TOP_LEVEL_NAME = 'All maps';

/** The folders and maps directly inside a folder. */
export function folderContents(
  library: MapListResponse,
  folderId: string | null,
): { folders: Folder[]; maps: MapFile[] } {
  return {
    folders: library.folders.filter((folder) => folder.parent === folderId),
    maps: library.maps.filter((map) => folderOfMap(library, map.id) === folderId),
  };
}

/** Says what is directly inside a folder, such as "2 folders · 1 map". */
export function contentsText(library: MapListResponse, folderId: string): string {
  const { folders, maps } = folderContents(library, folderId);
  const parts = [];
  if (folders.length > 0)
    parts.push(folders.length === 1 ? '1 folder' : `${folders.length} folders`);
  if (maps.length > 0) parts.push(maps.length === 1 ? '1 map' : `${maps.length} maps`);
  return parts.join(' · ') || 'Empty';
}

/** Where a folder is, such as "Skyland › Second Age". */
export function pathText(folders: Folder[], folderId: string | null): string {
  const names = folderPath(folders, folderId).map((folder) => folder.name);
  return names.join(' › ') || TOP_LEVEL_NAME;
}

/** A place something can be moved to. */
export interface Place {
  folderId: string | null;
  label: string;
}

/**
 * Every place a map can go, with each folder listed right after the one it is in. For a
 * folder, pass its id as `moving` to leave out itself and everything inside it.
 */
export function placesToMoveTo(folders: Folder[], moving?: string): Place[] {
  const placesInside = (parent: string | null): Place[] =>
    folders
      .filter((folder) => folder.parent === parent && folder.id !== moving)
      .flatMap(({ id }) => [{ folderId: id, label: pathText(folders, id) }, ...placesInside(id)]);
  return [{ folderId: null, label: `${TOP_LEVEL_NAME} (top level)` }, ...placesInside(null)];
}

/** The maps whose title contains every word of the search, in any order. */
export function searchMaps(maps: MapFile[], search: string): MapFile[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return maps.filter(({ title }) => words.every((word) => title.toLowerCase().includes(word)));
}
