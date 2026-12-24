/** Asks for a new folder's name and adds it to the open folder. */
import { useState, type FormEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { MAX_TITLE_LENGTH } from '../../shared/map';
import { addFolder } from '../api';
import { FolderIcon } from './FolderIcon';

interface NewFolderFormProps {
  /** The id of the folder it goes in. `null` is the top level. */
  parent: string | null;
  onAdded: () => void;
  onCancel: () => void;
}

export function NewFolderForm({ parent, onAdded, onCancel }: NewFolderFormProps) {
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await addFolder(name, parent);
      onAdded();
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsSaving(false);
    }
  }

  return (
    <div className="map-list__row map-list__row--new">
      <form className="map-list__form" onSubmit={(event) => void handleSubmit(event)}>
        <FolderIcon />
        <input
          className="text-input"
          aria-label="New folder name"
          placeholder="Folder name"
          autoFocus
          maxLength={MAX_TITLE_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && onCancel()}
        />
        <button type="submit" className="button" disabled={isSaving || !name.trim()}>
          Add folder
        </button>
        <button type="button" className="button button--quiet" onClick={onCancel}>
          Cancel
        </button>
      </form>
      {errorMessage && (
        <p className="map-list__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
