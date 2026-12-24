/**
 * Reads and changes `folders.json`, which sorts the campaign's maps into folders.
 * No map file is ever touched here. A campaign without the file has no folders yet.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ChangeFolderRequest } from '../shared/api';
import {
  CURRENT_FOLDERS_FORMAT_VERSION,
  folderPath,
  folderSchema,
  foldersFileSchema,
  type Folder,
  type FoldersFile,
} from '../shared/folders';
import { createQueue, saveJsonFile } from './json-file';

const foldersFilePath = (campaignDir: string) => path.join(campaignDir, 'folders.json');

const NO_FOLDERS: FoldersFile = {
  formatVersion: CURRENT_FOLDERS_FORMAT_VERSION,
  folders: [],
  places: {},
};

/** Lists the folders by name. A broken file is reported, so the maps can still be shown. */
export async function listFolders(
  campaignDir: string,
): Promise<Pick<FoldersFile, 'folders' | 'places'> & { problems: string[] }> {
  try {
    const { folders, places } = await readFoldersFile(campaignDir);
    folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    return { folders, places, problems: [] };
  } catch (error) {
    return { folders: [], places: {}, problems: [(error as Error).message] };
  }
}

/** Adds an empty folder. Returns undefined if the folder it should go in does not exist. */
export function addFolder(
  campaignDir: string,
  name: string,
  parent: string | null,
): Promise<Folder | undefined> {
  return inTurn(async () => {
    const file = await readFoldersFile(campaignDir);
    if (!isPlace(file, parent)) return undefined;
    const id = `folder-${randomBytes(4).toString('hex')}`;
    const folder = folderSchema.parse({ id, name, parent });
    await saveFoldersFile(campaignDir, { ...file, folders: [...file.folders, folder] });
    return folder;
  });
}

/**
 * Renames a folder, moves it into another one or changes its look. What is in it comes along.
 * Returns false if either folder does not exist, or if it would end up inside itself.
 */
export function changeFolder(
  campaignDir: string,
  id: string,
  changes: ChangeFolderRequest,
): Promise<boolean> {
  return inTurn(async () => {
    const file = await readFoldersFile(campaignDir);
    const folder = file.folders.find((each) => each.id === id);
    if (!folder) return false;
    const changed = { ...folder, ...changes };
    const isInsideItself = folderPath(file.folders, changed.parent).includes(folder);
    if (!isPlace(file, changed.parent) || isInsideItself) return false;

    const folders = file.folders.map((each) => (each === folder ? changed : each));
    await saveFoldersFile(campaignDir, { ...file, folders });
    return true;
  });
}

/**
 * Removes a folder but nothing in it: its maps and folders move up a level.
 * Returns false if there is no folder with that id.
 */
export function deleteFolder(campaignDir: string, id: string): Promise<boolean> {
  return inTurn(async () => {
    const file = await readFoldersFile(campaignDir);
    const deleted = file.folders.find((each) => each.id === id);
    if (!deleted) return false;

    const folders = file.folders
      .filter((each) => each !== deleted)
      .map((each) => (each.parent === id ? { ...each, parent: deleted.parent } : each));
    const places: FoldersFile['places'] = {};
    for (const [mapId, folderId] of Object.entries(file.places)) {
      const newPlace = folderId === id ? deleted.parent : folderId;
      if (newPlace) places[mapId] = newPlace;
    }
    await saveFoldersFile(campaignDir, { ...file, folders, places });
    return true;
  });
}

/** Puts a map in a folder. Returns false if there is no such folder. */
export function placeMap(
  campaignDir: string,
  mapId: string,
  folder: string | null,
): Promise<boolean> {
  return inTurn(async () => {
    const file = await readFoldersFile(campaignDir);
    if (!isPlace(file, folder)) return false;
    const places = new Map(Object.entries(file.places));
    if (folder) places.set(mapId, folder);
    else places.delete(mapId);
    await saveFoldersFile(campaignDir, { ...file, places: Object.fromEntries(places) });
    return true;
  });
}

/** Changes to the file wait their turn here. */
const inTurn = createQueue();

function isPlace({ folders }: FoldersFile, id: string | null): boolean {
  return id === null || folders.some((folder) => folder.id === id);
}

async function readFoldersFile(campaignDir: string): Promise<FoldersFile> {
  const filePath = foldersFilePath(campaignDir);
  if (!existsSync(filePath)) return NO_FOLDERS;
  try {
    return foldersFileSchema.parse(JSON.parse(await readFile(filePath, 'utf8')));
  } catch {
    // Stopping here also keeps a file that could be repaired from being saved over.
    throw new Error(
      'folders.json could not be read, so folders are off and every map is listed together. ' +
        'Repair the file, or move it out of the campaign folder to start sorting again.',
    );
  }
}

function saveFoldersFile(campaignDir: string, file: FoldersFile): Promise<void> {
  return saveJsonFile(foldersFilePath(campaignDir), foldersFileSchema.parse(file));
}
