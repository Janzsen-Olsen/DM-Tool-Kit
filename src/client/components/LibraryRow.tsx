/**
 * One row in the list, for a map or a folder: a link that opens it, and buttons to rename,
 * move or delete it. `MapRow` and `FolderRow` say what those do.
 */
import { useState, type FormEvent, type ReactNode } from 'react';
import type { ApiError } from '../../shared/api';
import { MAX_TITLE_LENGTH } from '../../shared/map';
import type { Place } from '../folder-view';
import { MoveForm } from './MoveForm';

interface LibraryRowProps {
  kind: 'map' | 'folder';
  name: string;
  /** Small print beside the name. */
  detail: string;
  picture: ReactNode;
  /** Where clicking the row leads. */
  address: string;
  /** Says what happens to the contents or files, before the DM confirms. */
  deleteNote: string;
  /** The id of the folder it is in. `null` is the top level. */
  folderId: string | null;
  /** Everywhere it could be, including where it is now. */
  places: Place[];
  onRename: (name: string) => Promise<unknown>;
  onMove: (folderId: string | null) => Promise<unknown>;
  onDelete: () => Promise<unknown>;
  /** Called after any of these worked, so the list can be loaded again. */
  onChanged: () => void;
  /** The form for changing how it looks, if it can be changed. */
  renderLookForm?: (onDone: () => void) => ReactNode;
}

export function LibraryRow({
  kind,
  name,
  detail,
  picture,
  address,
  deleteNote,
  folderId,
  places,
  onRename,
  onMove,
  onDelete,
  onChanged,
  renderLookForm,
}: LibraryRowProps) {
  const [mode, setMode] = useState<'viewing' | 'styling' | 'renaming' | 'moving' | 'deleting'>(
    'viewing',
  );
  const [newName, setNewName] = useState(name);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const canMove = places.length > 1;

  function startRenaming() {
    setNewName(name);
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
    void save(() => onRename(newName));
  }

  return (
    <li className="map-list__row">
      {mode === 'viewing' && (
        <>
          <a className="map-list__link" href={address}>
            {picture}
            <span className="map-list__title">{name}</span>
            <span className="map-list__size">{detail}</span>
          </a>
          <div className="map-list__actions">
            {renderLookForm && (
              <button
                type="button"
                className="button button--quiet"
                aria-label={`Customize ${name}`}
                onClick={() => setMode('styling')}
              >
                Customize
              </button>
            )}
            <button
              type="button"
              className="button button--quiet"
              aria-label={`Rename ${name}`}
              onClick={startRenaming}
            >
              Rename
            </button>
            {canMove && (
              <button
                type="button"
                className="button button--quiet"
                aria-label={`Move ${name}`}
                onClick={() => setMode('moving')}
              >
                Move
              </button>
            )}
            <button
              type="button"
              className="button button--quiet"
              aria-label={`Delete ${name}`}
              onClick={() => setMode('deleting')}
            >
              Delete
            </button>
          </div>
        </>
      )}

      {mode === 'styling' && renderLookForm && (
        <div className="map-list__form map-list__form--tall">
          {picture}
          {renderLookForm(goBack)}
        </div>
      )}

      {mode === 'renaming' && (
        <form className="map-list__form" onSubmit={handleRename}>
          {picture}
          <input
            className="text-input"
            aria-label={kind === 'map' ? 'Map name' : 'Folder name'}
            autoFocus
            maxLength={MAX_TITLE_LENGTH}
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onFocus={(event) => event.target.select()}
            onKeyDown={(event) => event.key === 'Escape' && goBack()}
          />
          <button type="submit" className="button" disabled={isSaving || !newName.trim()}>
            Save
          </button>
          <button type="button" className="button button--quiet" onClick={goBack}>
            Cancel
          </button>
        </form>
      )}

      {mode === 'moving' && (
        <div className="map-list__form">
          {picture}
          <MoveForm
            name={name}
            folderId={folderId}
            places={places}
            isSaving={isSaving}
            onMove={(chosen) => void save(() => onMove(chosen))}
            onCancel={goBack}
          />
        </div>
      )}

      {mode === 'deleting' && (
        <div className="map-list__form" role="group" aria-label={`Delete ${name}?`}>
          {picture}
          <p className="map-list__question">
            <strong>Delete “{name}”?</strong>
            <span>{deleteNote}</span>
          </p>
          <button
            type="button"
            className="button button--danger"
            disabled={isSaving}
            onClick={() => void save(onDelete)}
          >
            Delete {kind}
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
