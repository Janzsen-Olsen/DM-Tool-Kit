import { existsSync } from 'node:fs';
import { mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { API_ROUTES, areaUrl, mapUrl, pinImageUrl, tileUrl } from '../shared/api';
import { fullSizeZoom, type MapFile } from '../shared/map';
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

function blankPicture(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: '#3a6ea5' } });
}

function upload(title: string, picture: Buffer) {
  return app.inject({
    method: 'POST',
    url: API_ROUTES.maps,
    query: { title },
    headers: { 'content-type': 'application/octet-stream' },
    payload: picture,
  });
}

async function addTown(): Promise<MapFile> {
  return (await upload('Town', await blankPicture(300, 300).png().toBuffer())).json();
}

describe('adding a map', () => {
  it('saves the map, lists it and cuts it into tiles', async () => {
    const added = await upload('The Coast', await blankPicture(1000, 600).png().toBuffer());
    expect(added.statusCode).toBe(201);
    const map: MapFile = added.json();
    expect(map).toMatchObject({ title: 'The Coast', width: 1000, height: 600 });
    expect(map.id).toMatch(/^the-coast-[0-9a-f]{6}$/);

    const list = await app.inject({ url: API_ROUTES.maps });
    expect(list.json()).toMatchObject({ maps: [map], problems: [] });

    // At full size, 1000 x 600 needs 4 columns and 3 rows of tiles, counted from 0.
    const zoom = fullSizeZoom(map);
    const lastTile = await app.inject({ url: tileUrl(map.id, zoom, 2, 3) });
    expect(lastTile.statusCode).toBe(200);
    expect(await readdir(path.join(campaignDir, 'tiles', map.id))).toContain(String(zoom));
    expect(existsSync(path.join(campaignDir, 'tiles', map.id, String(zoom + 1)))).toBe(false);
  });

  it('turns a sideways phone photo the right way up', async () => {
    const photo = await blankPicture(400, 300).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    expect((await upload('Photo', photo)).json()).toMatchObject({ width: 300, height: 400 });
  });

  it('refuses a file that is not a picture and leaves nothing behind', async () => {
    const response = await upload('Notes', Buffer.from('not a picture'));
    expect(response.statusCode).toBe(400);
    expect(response.json().message).toContain('Use a PNG, JPG or WebP');
    expect(await readdir(path.join(campaignDir, 'maps'))).toEqual([]);
  });
});

describe('opening a map', () => {
  it('makes the tiles again if they were deleted', async () => {
    const map = await addTown();
    await rm(path.join(campaignDir, 'tiles'), { recursive: true });

    const opened = await app.inject({ url: mapUrl(map.id) });
    expect(opened.json()).toEqual(map);
    expect((await app.inject({ url: tileUrl(map.id, 0, 0, 0) })).statusCode).toBe(200);
  });

  it('says so when the map does not exist', async () => {
    const response = await app.inject({ url: mapUrl('nowhere') });
    expect(response.statusCode).toBe(404);
    expect(response.json().message).toBe('That map is not in this campaign.');
  });
});

describe('renaming a map', () => {
  function sendNewTitle(id: string, title: string) {
    return app.inject({ method: 'PATCH', url: mapUrl(id), payload: { title } });
  }

  it('changes the title and nothing else', async () => {
    const map = await addTown();
    const renamed = await sendNewTitle(map.id, '  Riverton  ');
    expect(renamed.json()).toEqual({ ...map, title: 'Riverton' });
    expect((await app.inject({ url: mapUrl(map.id) })).json()).toEqual(renamed.json());
    expect((await readdir(path.join(campaignDir, 'maps'))).sort()).toEqual(
      [`${map.id}.json`, map.image].sort(),
    );
  });

  it('refuses an empty title and keeps the old one', async () => {
    const map = await addTown();
    expect((await sendNewTitle(map.id, '   ')).statusCode).toBe(400);
    expect((await app.inject({ url: mapUrl(map.id) })).json()).toEqual(map);
  });

  it('says so when the map does not exist', async () => {
    expect((await sendNewTitle('nowhere', 'Riverton')).statusCode).toBe(404);
  });
});

describe('deleting a map', () => {
  it('takes it off the list but keeps its files, so it can be brought back', async () => {
    const map = await addTown();
    const other = await addTown();
    const deleted = await app.inject({ method: 'DELETE', url: mapUrl(map.id) });
    expect(deleted.statusCode).toBe(204);

    const list = await app.inject({ url: API_ROUTES.maps });
    expect(list.json()).toMatchObject({ maps: [other], problems: [] });
    expect(existsSync(path.join(campaignDir, 'tiles', map.id))).toBe(false);

    for (const fileName of [`${map.id}.json`, map.image]) {
      await rename(
        path.join(campaignDir, 'deleted-maps', fileName),
        path.join(campaignDir, 'maps', fileName),
      );
    }
    expect((await app.inject({ url: mapUrl(map.id) })).json()).toEqual(map);
  });

  it('says so when the map does not exist', async () => {
    const response = await app.inject({ method: 'DELETE', url: mapUrl('nowhere') });
    expect(response.statusCode).toBe(404);
  });
});

describe('areas', () => {
  const northreach = {
    name: 'Northreach',
    shape: 'outline',
    points: [
      { x: 0.1, y: 0.1 },
      { x: 0.4, y: 0.1 },
      { x: 0.4, y: 0.3 },
    ],
  };

  function save(mapId: string, areaId: string, area: object) {
    return app.inject({ method: 'PUT', url: areaUrl(mapId, areaId), payload: area });
  }

  async function savedAreas(mapId: string) {
    return (await app.inject({ url: mapUrl(mapId) })).json().areas;
  }

  it('saves a new area, changes it and deletes it', async () => {
    const map = await addTown();
    expect((await save(map.id, 'area-1', northreach)).statusCode).toBe(200);
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...northreach }]);

    await save(map.id, 'area-1', { ...northreach, name: 'Southreach' });
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...northreach, name: 'Southreach' }]);

    await app.inject({ method: 'DELETE', url: areaUrl(map.id, 'area-1') });
    expect(await savedAreas(map.id)).toEqual([]);
  });

  it('saves a pin', async () => {
    const map = await addTown();
    const pin = { name: 'The Old Mill', shape: 'pin', points: [{ x: 0.5, y: 0.25 }] };
    expect((await save(map.id, 'area-1', pin)).statusCode).toBe(200);
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...pin }]);
  });

  it('links an area to another map, and keeps the link if that map is deleted', async () => {
    const map = await addTown();
    const region = await addTown();
    const linked = { ...northreach, opens: region.id };
    await save(map.id, 'area-1', linked);
    await app.inject({ method: 'DELETE', url: mapUrl(region.id) });
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...linked }]);

    await save(map.id, 'area-1', northreach);
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...northreach }]);
  });

  it("saves an area's own color and shading, and refuses ones that make no sense", async () => {
    const map = await addTown();
    const styled = { ...northreach, color: '#5f8fc9', shading: 0.6 };
    expect((await save(map.id, 'area-1', styled)).statusCode).toBe(200);
    expect(await savedAreas(map.id)).toEqual([{ id: 'area-1', ...styled }]);

    expect((await save(map.id, 'area-1', { ...styled, color: 'blue' })).statusCode).toBe(400);
    expect((await save(map.id, 'area-1', { ...styled, shading: 2 })).statusCode).toBe(400);
  });

  it('refuses a link that is not a map id', async () => {
    const map = await addTown();
    const response = await save(map.id, 'area-1', { ...northreach, opens: '../secrets' });
    expect(response.statusCode).toBe(400);
  });

  it('keeps every change when several arrive at once', async () => {
    const map = await addTown();
    const ids = ['area-1', 'area-2', 'area-3', 'area-4'];
    await Promise.all([
      ...ids.map((id) => save(map.id, id, northreach)),
      app.inject({ method: 'PATCH', url: mapUrl(map.id), payload: { title: 'Riverton' } }),
    ]);
    const opened = (await app.inject({ url: mapUrl(map.id) })).json();
    expect(opened.title).toBe('Riverton');
    expect(opened.areas).toHaveLength(ids.length);
  });

  it('refuses an outline with too few points and says why', async () => {
    const map = await addTown();
    const response = await save(map.id, 'area-1', { ...northreach, points: [{ x: 0, y: 0 }] });
    expect(response.statusCode).toBe(400);
    expect(response.json().problems).toEqual(['An outline needs 3 points or more.']);
    expect(await savedAreas(map.id)).toEqual([]);
  });

  it('says so when the map does not exist', async () => {
    expect((await save('nowhere', 'area-1', northreach)).statusCode).toBe(404);
  });
});

describe('pin pictures', () => {
  function uploadPinPicture(picture: Buffer) {
    return app.inject({
      method: 'POST',
      url: API_ROUTES.pinImages,
      headers: { 'content-type': 'application/octet-stream' },
      payload: picture,
    });
  }

  it('shrinks a picture, saves it and puts it on a pin', async () => {
    const added = await uploadPinPicture(await blankPicture(900, 500).png().toBuffer());
    expect(added.statusCode).toBe(201);
    const { image } = added.json();
    const picture = await app.inject({ url: pinImageUrl(image) });
    expect(await sharp(picture.rawPayload).metadata()).toMatchObject({ width: 256, height: 256 });

    const map = await addTown();
    const pin = { name: 'Dragon', shape: 'pin', points: [{ x: 0.5, y: 0.5 }], image };
    const saved = await app.inject({
      method: 'PUT',
      url: areaUrl(map.id, 'area-1'),
      payload: pin,
    });
    expect(saved.json().areas).toEqual([{ id: 'area-1', ...pin }]);
  });

  it('keeps one file when the same picture is added twice', async () => {
    const picture = await blankPicture(300, 300).png().toBuffer();
    const names = [await uploadPinPicture(picture), await uploadPinPicture(picture)];
    expect(names[0]?.json()).toEqual(names[1]?.json());
    expect(await readdir(path.join(campaignDir, 'pin-images'))).toHaveLength(1);
  });

  it('lists the pictures, so any map can use them again', async () => {
    const list = async () => (await app.inject({ url: API_ROUTES.pinImages })).json().images;
    expect(await list()).toEqual([]);

    const added = await uploadPinPicture(await blankPicture(300, 300).png().toBuffer());
    await writeFile(path.join(campaignDir, 'pin-images', 'notes.txt'), 'not a pin picture');
    expect(await list()).toEqual([added.json().image]);
  });

  it('refuses a file that is not a picture', async () => {
    const response = await uploadPinPicture(Buffer.from('not a picture'));
    expect(response.statusCode).toBe(400);
    expect(response.json().message).toContain('Use a PNG, JPG or WebP');
  });
});

describe('listing maps', () => {
  it('is empty for a campaign with no maps folder', async () => {
    const response = await app.inject({ url: API_ROUTES.maps });
    expect(response.json()).toMatchObject({ maps: [], problems: [] });
  });

  it('reports a broken map file and still lists the others', async () => {
    const map = await addTown();
    await writeFile(path.join(campaignDir, 'maps', 'broken.json'), '{ not json');

    const response = await app.inject({ url: API_ROUTES.maps });
    expect(response.json().maps).toEqual([map]);
    expect(response.json().problems).toEqual([
      'maps/broken.json could not be read, so that map is not listed.',
    ]);
  });
});
