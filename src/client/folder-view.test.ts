import { describe, expect, it } from 'vitest';
import type { MapListResponse } from '../shared/api';
import type { Folder } from '../shared/folders';
import type { MapFile } from '../shared/map';
import { contentsText, folderContents, pathText, placesToMoveTo, searchMaps } from './folder-view';

function map(id: string, title: string): MapFile {
  const image = `${id}.png`;
  return { formatVersion: 1, id, title, image, width: 100, height: 100, areas: [] };
}

function folder(id: string, name: string, parent: string | null): Folder {
  return { id, name, parent, color: null, image: null };
}

const world = map('world', 'World of Skyland');
const north = map('north', 'Northreach');
const stray = map('stray', 'Old Skyland sketch');

const library: MapListResponse = {
  maps: [north, stray, world],
  folders: [
    folder('regions', 'Regions', 'second-age'),
    folder('second-age', 'Second Age', 'skyland'),
    folder('skyland', 'Skyland', null),
  ],
  places: { world: 'skyland', north: 'regions', stray: 'a-folder-that-is-gone' },
  problems: [],
};

describe('folderContents', () => {
  it('gives only what is directly inside', () => {
    const inside = folderContents(library, 'skyland');
    expect(inside.folders.map(({ name }) => name)).toEqual(['Second Age']);
    expect(inside.maps).toEqual([world]);
  });

  it('shows a map at the top level when its folder is missing, so it is never lost', () => {
    expect(folderContents(library, null).maps).toEqual([stray]);
  });
});

it('contentsText counts what is directly inside', () => {
  expect(contentsText(library, 'skyland')).toBe('1 folder · 1 map');
  expect(contentsText({ ...library, places: {} }, 'regions')).toBe('Empty');
});

it('pathText spells out where a folder is', () => {
  expect(pathText(library.folders, 'regions')).toBe('Skyland › Second Age › Regions');
  expect(pathText(library.folders, null)).toBe('All maps');
});

describe('placesToMoveTo', () => {
  it('lists each folder after the one it is in', () => {
    const ids = placesToMoveTo(library.folders).map(({ folderId }) => folderId);
    expect(ids).toEqual([null, 'skyland', 'second-age', 'regions']);
  });

  it('leaves out a moving folder and everything inside it', () => {
    const ids = placesToMoveTo(library.folders, 'second-age').map(({ folderId }) => folderId);
    expect(ids).toEqual([null, 'skyland']);
  });
});

it('searchMaps finds titles with every word, in any order and any case', () => {
  expect(searchMaps(library.maps, 'skyland')).toEqual([stray, world]);
  expect(searchMaps(library.maps, ' SKYLAND world ')).toEqual([world]);
});
