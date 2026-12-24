/** One map in the list: a link that opens it, and buttons to rename or delete it. */
import { useState, type FormEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { MAX_TITLE_LENGTH, type MapFile } from '../../shared/map';
import { deleteMap, renameMap } from '../api';
import { mapAddress } from '../navigation';
import { MapThumbnail } from './MapThumbnail';

interface MapRowProps {
  map: MapFile;
  /** Called after the map was renamed or deleted, so the list can be loaded again. */
  onChanged: () => void;
}

export function MapRow({ map, onChanged }: MapRowProps) {
  const [mode, setMode] = useState<'viewing' | 'renaming' | 'deleting'>('viewing');
  const [newTitle, setNewTitle] = useState(map.title);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  function startRenaming() {
    setNewTitle(map.title);
    setMode('renaming');
  }

  function goBack() {
    setErrorMessage(undefined);
    setMode('viewing');
  }

  async function save(change: () => Promise<unknown>) {
    setIsSaving(true);
    try {
      await change();
      goBack();
      onChanged();
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleRename(event: FormEvent) {
    event.preventDefault();
    void save(() => renameMap(map.id, newTitle));
  }

  return (
    <li className="map-list__row">
      {mode === 'viewing' && (
        <>
          <a className="map-list__link" href={mapAddress(map.id)}>
            <MapThumbnail map={map} />
            <span className="map-list__title">{map.title}</span>
            <span className="map-list__size">
              {map.width.toLocaleString()} × {map.height.toLocaleString()} px
            </span>
          </a>
          <div className="map-list__actions">
            <button
              type="button"
              className="button button--quiet"
              aria-label={`Rename ${map.title}`}
              onClick={startRenaming}
            >
              Rename
            </button>
            <button
              type="button"
              className="button button--quiet"
              aria-label={`Delete ${map.title}`}
              onClick={() => setMode('deleting')}
            >
              Delete
            </button>
          </div>
        </>
      )}

      {mode === 'renaming' && (
        <form className="map-list__form" onSubmit={handleRename}>
          <MapThumbnail map={map} />
          <input
            className="text-input"
            aria-label="Map name"
            autoFocus
            maxLength={MAX_TITLE_LENGTH}
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => event.key === 'Escape' && goBack()}
          />
          <button type="submit" className="button" disabled={isSaving || !newTitle.trim()}>
            Save
          </button>
          <button type="button" className="button button--quiet" onClick={goBack}>
            Cancel
          </button>
        </form>
      )}

      {mode === 'deleting' && (
        <div className="map-list__form" role="group" aria-label={`Delete ${map.title}?`}>
          <MapThumbnail map={map} />
          <p className="map-list__question">
            <strong>Delete “{map.title}”?</strong>
            <span>
              Its files are kept in the campaign’s deleted-maps folder, in case you want it back.
            </span>
          </p>
          <button
            type="button"
            className="button button--danger"
            disabled={isSaving}
            onClick={() => void save(() => deleteMap(map.id))}
          >
            Delete map
          </button>
          <button type="button" className="button button--quiet" autoFocus onClick={goBack}>
            Keep it
          </button>
        </div>
      )}

      {errorMessage && (
        <p className="map-list__error" role="alert">
          {errorMessage}
        </p>
      )}
    </li>
  );
}
