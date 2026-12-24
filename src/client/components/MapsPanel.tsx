/** The list on the home screen: the folders and maps in one folder, and ways to add more. */
import { useState } from 'react';
import { useMaps } from '../api';
import { folderContents } from '../folder-view';
import { AddMapButton } from './AddMapButton';
import { FolderRow } from './FolderRow';
import { FolderTrail } from './FolderTrail';
import { LogoMark } from './LogoMark';
import { MapRow } from './MapRow';
import { NewFolderForm } from './NewFolderForm';

interface MapsPanelProps {
  /** The id of the folder to show. `null` is the top level. */
  openFolderId: string | null;
}

export function MapsPanel({ openFolderId }: MapsPanelProps) {
  const { list, reload } = useMaps();
  /** The folder the DM is adding one to. Opening another folder closes the form. */
  const [addingTo, setAddingTo] = useState<string | null>();
  const library = list.status === 'loaded' ? list.data : undefined;

  // A folder can be gone if it was deleted in another tab, or the address is an old one.
  const isMissing =
    openFolderId !== null &&
    library !== undefined &&
    !library.folders.some((folder) => folder.id === openFolderId);
  const folderId = isMissing ? null : openFolderId;
  const { folders, maps } = library ? folderContents(library, folderId) : { folders: [], maps: [] };
  const isAdding = addingTo === folderId;
  const isEmpty = library !== undefined && folders.length === 0 && maps.length === 0;

  return (
    <section className="panel" aria-labelledby="maps-heading">
      <header className="panel__header">
        <FolderTrail folders={library?.folders ?? []} openFolderId={folderId} />
        <div className="panel__actions">
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setAddingTo(folderId)}
          >
            New folder
          </button>
          <AddMapButton folderId={folderId} />
        </div>
      </header>

      {list.status === 'failed' && (
        <p className="notice notice--error" role="alert">
          {list.error.message}
        </p>
      )}
      {library?.problems.map((problem) => (
        <p key={problem} className="notice notice--error">
          {problem}
        </p>
      ))}
      {isMissing && (
        <p className="notice" role="status">
          That folder is no longer in the campaign, so this is the top level.
        </p>
      )}

      {isAdding && (
        <NewFolderForm
          parent={folderId}
          onAdded={() => {
            setAddingTo(undefined);
            reload();
          }}
          onCancel={() => setAddingTo(undefined)}
        />
      )}

      {isEmpty && !isAdding && (
        <div className="empty-state">
          <div className="empty-state__icon">
            <LogoMark size={40} />
          </div>
          <p className="empty-state__title">{folderId ? 'This folder is empty' : 'No maps yet'}</p>
          <p className="empty-state__text">
            {folderId
              ? 'Maps you add here go in this folder. To bring in one you already have, choose “Move” from its three dots.'
              : 'Export a map from Wonderdraft or Dungeondraft as an image, then choose “Add map”.'}
          </p>
        </div>
      )}

      {library && !isEmpty && (
        <ul className="map-list">
          {folders.map((folder) => (
            <FolderRow key={folder.id} folder={folder} library={library} onChanged={reload} />
          ))}
          {maps.map((map) => (
            <MapRow key={map.id} map={map} library={library} onChanged={reload} />
          ))}
        </ul>
      )}
    </section>
  );
}
