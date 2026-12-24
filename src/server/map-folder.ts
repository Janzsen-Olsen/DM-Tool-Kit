/**
 * Reads and writes the maps in a campaign folder.
 *
 *   maps/<id>.png    the picture, exactly as the DM added it (or .jpg, .webp)
 *   maps/<id>.json   its title, size and areas (see src/shared/map.ts)
 *   tiles/<id>/      cut from the picture by tile-maker.ts; remade if deleted
 *   deleted-maps/    the picture and map file of each map the DM deleted
 */
import { randomBytes } from 'node:crypto';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { MapListResponse } from '../shared/api';
import {
  CURRENT_MAP_FORMAT_VERSION,
  isMapId,
  mapSchema,
  type Area,
  type MapFile,
} from '../shared/map';
import { inspectPicture, makeTiles } from './tile-maker';

const mapsDir = (campaignDir: string) => path.join(campaignDir, 'maps');
export const tilesDir = (campaignDir: string) => path.join(campaignDir, 'tiles');
const deletedMapsDir = (campaignDir: string) => path.join(campaignDir, 'deleted-maps');

/** Lists every map by title. A broken map file is reported without hiding the others. */
export async function listMaps(campaignDir: string): Promise<MapListResponse> {
  if (!existsSync(mapsDir(campaignDir))) return { maps: [], problems: [] };

  const maps: MapFile[] = [];
  const problems: string[] = [];
  for (const fileName of await readdir(mapsDir(campaignDir))) {
    if (!fileName.endsWith('.json')) continue;
    try {
      maps.push(await readMapFile(campaignDir, path.basename(fileName, '.json')));
    } catch {
      problems.push(`maps/${fileName} could not be read, so that map is not listed.`);
    }
  }
  maps.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
  return { maps, problems };
}

/** Gets one map ready to view, or returns undefined if there is no map with that id. */
export async function openMap(campaignDir: string, id: string): Promise<MapFile | undefined> {
  const map = await findMap(campaignDir, id);
  if (!map) return undefined;
  await ensureTiles(campaignDir, map);
  return map;
}

/**
 * Adds a picture to the campaign as a new map.
 * Returns undefined, leaving nothing behind, if it is not a picture we can open.
 */
export async function addMap(
  campaignDir: string,
  title: string,
  picture: Readable,
): Promise<MapFile | undefined> {
  const id = newMapId(title);
  await mkdir(mapsDir(campaignDir), { recursive: true });
  const uploadPath = path.join(mapsDir(campaignDir), `${id}.upload`);

  try {
    await pipeline(picture, createWriteStream(uploadPath));
    const info = await inspectPicture(uploadPath);
    if (!info) return undefined;

    const map = mapSchema.parse({
      formatVersion: CURRENT_MAP_FORMAT_VERSION,
      id,
      title,
      image: `${id}.${info.fileEnding}`,
      width: info.width,
      height: info.height,
    });
    await makeTiles(uploadPath, path.join(tilesDir(campaignDir), id));
    await rename(uploadPath, path.join(mapsDir(campaignDir), map.image));
    // Written last: a map is only listed once everything it needs is in place.
    await saveMapFile(campaignDir, map);
    return map;
  } finally {
    await rm(uploadPath, { force: true });
  }
}

/** Changes a map's title. Its id and files keep their names, so nothing else is affected. */
export async function renameMap(
  campaignDir: string,
  id: string,
  title: string,
): Promise<MapFile | undefined> {
  return changeMap(campaignDir, id, (map) => ({ ...map, title }));
}

/** Adds an area to a map, or replaces the one that has the same id. */
export async function saveArea(
  campaignDir: string,
  mapId: string,
  area: Area,
): Promise<MapFile | undefined> {
  return changeMap(campaignDir, mapId, (map) => {
    const isNew = !map.areas.some(({ id }) => id === area.id);
    const areas = isNew
      ? [...map.areas, area]
      : map.areas.map((existing) => (existing.id === area.id ? area : existing));
    return { ...map, areas };
  });
}

/** Removes an area from a map. Removing one that is already gone changes nothing. */
export async function deleteArea(
  campaignDir: string,
  mapId: string,
  areaId: string,
): Promise<MapFile | undefined> {
  return changeMap(campaignDir, mapId, (map) => ({
    ...map,
    areas: map.areas.filter(({ id }) => id !== areaId),
  }));
}

/**
 * Takes a map out of the campaign. The picture and map file are moved to `deleted-maps/`,
 * not erased, so a mistake can be undone by moving both back into `maps/`.
 * Returns false if there is no map with that id.
 */
export async function deleteMap(campaignDir: string, id: string): Promise<boolean> {
  const map = await findMap(campaignDir, id);
  if (!map) return false;
  await mkdir(deletedMapsDir(campaignDir), { recursive: true });
  // The map file goes first: without it the map is no longer listed.
  for (const fileName of [`${id}.json`, map.image]) {
    await rename(
      path.join(mapsDir(campaignDir), fileName),
      path.join(deletedMapsDir(campaignDir), fileName),
    );
  }
  await rm(path.join(tilesDir(campaignDir), id), { recursive: true, force: true });
  return true;
}

/** Settles when the most recent change to a map file has finished. */
let latestChange: Promise<unknown> = Promise.resolve();

/**
 * Reads a map file, changes it and saves it. Changes wait their turn, so two made at
 * nearly the same moment are both kept. Returns undefined if there is no such map.
 */
function changeMap(
  campaignDir: string,
  id: string,
  change: (map: MapFile) => MapFile,
): Promise<MapFile | undefined> {
  const work = latestChange.then(async () => {
    const map = await findMap(campaignDir, id);
    if (!map) return undefined;
    const changed = mapSchema.parse(change(map));
    await saveMapFile(campaignDir, changed);
    return changed;
  });
  latestChange = work.catch(() => undefined); // One failed save must not block the next.
  return work;
}

/** Reads a map file, or returns undefined if there is no map with that id. */
async function findMap(campaignDir: string, id: string): Promise<MapFile | undefined> {
  if (!isMapId(id) || !existsSync(path.join(mapsDir(campaignDir), `${id}.json`))) return undefined;
  return readMapFile(campaignDir, id);
}

/**
 * Writes to a side file and swaps it in, so closing the app halfway through a save
 * cannot damage a map file that was fine before.
 */
async function saveMapFile(campaignDir: string, map: MapFile): Promise<void> {
  const mapFilePath = path.join(mapsDir(campaignDir), `${map.id}.json`);
  const unfinishedPath = `${mapFilePath}.unfinished`;
  await writeFile(unfinishedPath, `${JSON.stringify(map, null, 2)}\n`);
  await rename(unfinishedPath, mapFilePath);
}

async function readMapFile(campaignDir: string, id: string): Promise<MapFile> {
  const text = await readFile(path.join(mapsDir(campaignDir), `${id}.json`), 'utf8');
  const map = mapSchema.parse(JSON.parse(text));
  if (map.id !== id) throw new Error(`maps/${id}.json has a different id inside it.`);
  return map;
}

/** Tiles being made right now, so two requests for one map share the work. */
const tilesInProgress = new Map<string, Promise<void>>();

async function ensureTiles(campaignDir: string, map: MapFile): Promise<void> {
  const mapTilesDir = path.join(tilesDir(campaignDir), map.id);
  if (existsSync(mapTilesDir)) return;

  let work = tilesInProgress.get(mapTilesDir);
  if (!work) {
    work = makeTiles(path.join(mapsDir(campaignDir), map.image), mapTilesDir).finally(() =>
      tilesInProgress.delete(mapTilesDir),
    );
    tilesInProgress.set(mapTilesDir, work);
  }
  await work;
}

/** Turns "The Shattered Coast" into something like "the-shattered-coast-1a2b3c". */
function newMapId(title: string): string {
  const readablePart = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/^-+|-+$/g, '');
  return `${readablePart || 'map'}-${randomBytes(3).toString('hex')}`;
}
