/**
 * The maps to choose from when linking an area. The DM goes through the same folders as on
 * the home screen, or searches all of them at once.
 */
import { useState } from 'react';
import type { MapListResponse } from '../../shared/api';
import { folderOfMap } from '../../shared/folders';
import { contentsText, folderContents, pathText, searchMaps } from '../folder-view';
import { FolderIcon } from './FolderIcon';
import { MapThumbnail } from './MapThumbnail';

interface MapChoicesProps {
  library: MapListResponse;
  /** The id of the map to leave out: the one the area is on. */
  mapId: string;
  /** The id of the map that is chosen now, if any. */
  current: string | undefined;
  isSaving: boolean;
  onChoose: (mapId: string) => void;
}

export function MapChoices({ library, mapId, current, isSaving, onChoose }: MapChoicesProps) {
  const [search, setSearch] = useState('');
  // Starts beside the linked map, or beside the open one if there is no link yet.
  const [folderId, setFolderId] = useState(() => folderOfMap(library, current ?? mapId));

  const isSearching = search.trim() !== '';
  const openFolder = library.folders.find((folder) => folder.id === folderId);
  const contents = folderContents(library, folderId);
  const folders = isSearching ? [] : contents.folders;
  const foundMaps = isSearching ? searchMaps(library.maps, search) : contents.maps;
  const maps = foundMaps.filter((map) => map.id !== mapId);

  return (
    <>
      <input
        type="search"
        className="text-input"
        aria-label="Search all maps"
        placeholder="Search all maps"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {!isSearching && openFolder && (
        <div className="map-choices__place">
          <button
            type="button"
            className="button button--quiet"
            onClick={() => setFolderId(openFolder.parent)}
          >
            ← Up
          </button>
          <span>{pathText(library.folders, openFolder.id)}</span>
        </div>
      )}
      <div className="map-choices" role="group" aria-label="Maps">
        {folders.map((folder) => (
          <button
            key={folder.id}
            type="button"
            className="map-choices__choice"
            onClick={() => setFolderId(folder.id)}
          >
            <FolderIcon color={folder.color} image={folder.image} />
            <span className="map-choices__text">
              {folder.name}
              <span className="map-choices__detail">{contentsText(library, folder.id)}</span>
            </span>
          </button>
        ))}
        {maps.map((map) => (
          <button
            key={map.id}
            type="button"
            className="map-choices__choice"
            aria-pressed={map.id === current}
            disabled={isSaving}
            onClick={() => onChoose(map.id)}
          >
            <MapThumbnail map={map} />
            <span className="map-choices__text">
              {map.title}
              {isSearching && (
                <span className="map-choices__detail">
                  {pathText(library.folders, folderOfMap(library, map.id))}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      {folders.length === 0 && maps.length === 0 && (
        <p className="tool-card__text">
          {isSearching ? 'No other map has that in its name.' : 'No other maps in this folder.'}
        </p>
      )}
    </>
  );
}
