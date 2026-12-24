import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  API_ROUTES,
  folderUrl,
  mapPlaceUrl,
  mapUrl,
  type ChangeFolderRequest,
  type MapListResponse,
} from '../shared/api';
import type { Folder } from '../shared/folders';
import type { MapFile } from '../shared/map';
import { buildApp } from './app';

let campaignDir: string;
let app: FastifyInstance;

beforeEach(async () => {
  campaignDir = await mkdtemp(path.join(tmpdir(), 'dm-tool-kit-test-'));
  app = buildApp({ campaignDir });
});

afterEach(async () => {
  await app.close();
  await rm(campaignDir, { recursive: true, force: true });
});

const foldersFile = () => path.join(campaignDir, 'folders.json');

async function list(): Promise<MapListResponse> {
  return (await app.inject({ url: API_ROUTES.maps })).json();
}

async function addMap(title: string, folder?: string): Promise<MapFile> {
  const picture = sharp({ create: { width: 50, height: 50, channels: 3, background: '#3a6ea5' } });
  const response = await app.inject({
    method: 'POST',
    url: API_ROUTES.maps,
    query: folder ? { title, folder } : { title },
    headers: { 'content-type': 'application/octet-stream' },
    payload: await picture.png().toBuffer(),
  });
  return response.json();
}

function sendFolder(name: string, parent: string | null) {
  return app.inject({ method: 'POST', url: API_ROUTES.folders, payload: { name, parent } });
}

async function addFolder(name: string, parent: string | null = null): Promise<Folder> {
  return (await sendFolder(name, parent)).json();
}

function change(id: string, changes: ChangeFolderRequest) {
  return app.inject({ method: 'PATCH', url: folderUrl(id), payload: changes });
}

function moveMap(id: string, folder: string | null) {
  return app.inject({ method: 'PUT', url: mapPlaceUrl(id), payload: { folder } });
}

describe('a campaign from before folders existed', () => {
  it('lists every map at the top level and writes nothing', async () => {
    const map = await addMap('World');
    expect(await list()).toEqual({ maps: [map], folders: [], places: {}, problems: [] });
    expect(existsSync(foldersFile())).toBe(false);
  });
});

describe('adding a folder', () => {
  it('puts it at the top level or inside another, and lists them by name', async () => {
    const world = await addFolder('  Skyland ');
    const age = await addFolder('Second Age', world.id);
    expect(world).toMatchObject({ name: 'Skyland', parent: null });
    expect(age.parent).toBe(world.id);
    expect((await list()).folders).toEqual([age, world]);
  });

  it('refuses an empty name or a parent that does not exist', async () => {
    expect((await sendFolder('  ', null)).statusCode).toBe(400);
    expect((await sendFolder('Towns', 'nowhere')).statusCode).toBe(404);
    expect((await list()).folders).toEqual([]);
  });

  it('keeps every folder when several arrive at once', async () => {
    await Promise.all(['A', 'B', 'C', 'D'].map((name) => addFolder(name)));
    expect((await list()).folders.map(({ name }) => name)).toEqual(['A', 'B', 'C', 'D']);
  });
});

describe('sorting maps', () => {
  it('moves a map in and out of a folder without touching its files', async () => {
    const map = await addMap('World');
    const mapFile = path.join(campaignDir, 'maps', `${map.id}.json`);
    const before = await readFile(mapFile, 'utf8');
    const folder = await addFolder('Skyland');

    expect((await moveMap(map.id, folder.id)).statusCode).toBe(204);
    expect((await list()).places).toEqual({ [map.id]: folder.id });
    expect(await readFile(mapFile, 'utf8')).toBe(before);
    expect(await readdir(path.join(campaignDir, 'maps'))).toHaveLength(2);

    expect((await moveMap(map.id, null)).statusCode).toBe(204);
    expect((await list()).places).toEqual({});
  });

  it('adds a new map straight into the open folder', async () => {
    const folder = await addFolder('Skyland');
    const map = await addMap('World', folder.id);
    expect((await list()).places).toEqual({ [map.id]: folder.id });
  });

  it('still adds the map if the folder was deleted during the upload', async () => {
    const map = await addMap('World', 'folder-gone');
    expect(await list()).toMatchObject({ maps: [map], places: {} });
  });

  it('refuses a map or folder that does not exist', async () => {
    const map = await addMap('World');
    expect((await moveMap(map.id, 'nowhere')).statusCode).toBe(404);
    expect((await moveMap('nowhere', null)).statusCode).toBe(404);
  });
});

describe('changing a folder', () => {
  it('renames it and moves it, keeping what is inside', async () => {
    const world = await addFolder('Skyland');
    const towns = await addFolder('Towns');
    const map = await addMap('Riverton', towns.id);

    await change(towns.id, { name: 'Cities' });
    await change(towns.id, { parent: world.id });
    const { folders, places } = await list();
    expect(folders).toContainEqual({ ...towns, name: 'Cities', parent: world.id });
    expect(places).toEqual({ [map.id]: towns.id });

    await change(towns.id, { parent: null });
    expect((await list()).folders).toContainEqual({ ...towns, name: 'Cities' });
  });

  it('refuses to move a folder inside itself', async () => {
    const world = await addFolder('Skyland');
    const age = await addFolder('Second Age', world.id);
    expect((await change(world.id, { parent: world.id })).statusCode).toBe(400);
    expect((await change(world.id, { parent: age.id })).statusCode).toBe(400);
    expect((await list()).folders).toContainEqual(world);
  });
});

describe('how a folder looks', () => {
  const look = { color: '#5f8fc9', image: '0123456789abcdef.webp' };

  it('saves a color and a picture, keeps them through a rename, and takes them off', async () => {
    const folder = await addFolder('Skyland');
    expect(folder).toMatchObject({ color: null, image: null });

    await change(folder.id, { color: look.color });
    await change(folder.id, { image: look.image });
    await change(folder.id, { name: 'Embervale' });
    expect((await list()).folders).toEqual([{ ...folder, ...look, name: 'Embervale' }]);

    await change(folder.id, { color: null, image: null });
    expect((await list()).folders).toEqual([{ ...folder, name: 'Embervale' }]);
  });

  it('gives the standard look to folders saved before looks existed', async () => {
    const older = { id: 'folder-1', name: 'Skyland', parent: null };
    await writeFile(
      foldersFile(),
      JSON.stringify({ formatVersion: 1, folders: [older], places: {} }),
    );
    const { folders, problems } = await list();
    expect(folders).toEqual([{ ...older, color: null, image: null }]);
    expect(problems).toEqual([]);
  });

  it('refuses a color or picture that is not one', async () => {
    const folder = await addFolder('Skyland');
    expect((await change(folder.id, { color: 'url(x)' })).statusCode).toBe(400);
    expect((await change(folder.id, { image: '../secrets.webp' })).statusCode).toBe(400);
    expect((await list()).folders).toEqual([folder]);
  });
});

describe('deleting a folder', () => {
  it('moves its maps and folders up a level', async () => {
    const world = await addFolder('Skyland');
    const age = await addFolder('Second Age', world.id);
    const towns = await addFolder('Towns', age.id);
    const map = await addMap('World', age.id);
    const town = await addMap('Riverton', towns.id);

    const remove = (id: string) => app.inject({ method: 'DELETE', url: folderUrl(id) });
    expect((await remove(age.id)).statusCode).toBe(204);
    expect(await list()).toMatchObject({
      folders: [world, { ...towns, parent: world.id }],
      places: { [map.id]: world.id, [town.id]: towns.id },
    });

    await remove(world.id);
    expect(await list()).toMatchObject({
      maps: [town, map],
      folders: [{ ...towns, parent: null }],
      places: { [town.id]: towns.id },
    });
    expect((await remove(world.id)).statusCode).toBe(404);
  });
});

describe('a damaged folders.json', () => {
  const loop = {
    formatVersion: 1,
    folders: [
      { id: 'a', name: 'A', parent: 'b' },
      { id: 'b', name: 'B', parent: 'a' },
    ],
    places: {},
  };

  it.each(['{ not json', JSON.stringify(loop)])(
    'is reported and never saved over, and every map is still listed',
    async (contents) => {
      const map = await addMap('World');
      await writeFile(foldersFile(), contents);

      const { maps, folders, problems } = await list();
      expect(maps).toEqual([map]);
      expect(folders).toEqual([]);
      expect(problems[0]).toContain('folders.json could not be read');

      const refused = await sendFolder('Skyland', null);
      expect(refused.statusCode).toBe(500);
      expect(refused.json().message).toContain('folders.json could not be read');
      expect(await readFile(foldersFile(), 'utf8')).toBe(contents);
      expect((await app.inject({ url: mapUrl(map.id) })).json()).toEqual(map);
    },
  );
});
