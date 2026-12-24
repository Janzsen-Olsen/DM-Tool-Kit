/**
 * Reads and writes the maps in a campaign folder.
 *
 *   maps/<id>.png    the picture, exactly as the DM added it (or .jpg, .webp)
 *   maps/<id>.json   its title and size (see src/shared/map.ts)
 *   tiles/<id>/      cut from the picture by tile-maker.ts; remade if deleted
 */
import { randomBytes } from 'node:crypto';
import { createWriteStream, existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { MapListResponse } from '../shared/api';
import { CURRENT_MAP_FORMAT_VERSION, isMapId, mapSchema, type MapFile } from '../shared/map';
import { inspectPicture, makeTiles } from './tile-maker';

const mapsDir = (campaignDir: string) => path.join(campaignDir, 'maps');
export const tilesDir = (campaignDir: string) => path.join(campaignDir, 'tiles');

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
  if (!isMapId(id) || !existsSync(path.join(mapsDir(campaignDir), `${id}.json`))) return undefined;
  const map = await readMapFile(campaignDir, id);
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
    await writeFile(
      path.join(mapsDir(campaignDir), `${id}.json`),
      `${JSON.stringify(map, null, 2)}\n`,
    );
    return map;
  } finally {
    await rm(uploadPath, { force: true });
  }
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
