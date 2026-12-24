/** Lets the DM pick a picture from their computer, adds it, then opens the new map. */
import { useRef, useState, type ChangeEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { addMap } from '../api';
import { goToMap } from '../navigation';
import { OFFERED_FILES, titleFromFileName, whyNotAPicture } from '../picked-file';

interface AddMapButtonProps {
  /** The id of the folder the new map goes in. `null` is the top level. */
  folderId: string | null;
}

export function AddMapButton({ folderId }: AddMapButtonProps) {
  const filePicker = useRef<HTMLInputElement>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.target;
    const picture = picker.files?.[0];
    if (!picture) return;

    const reason = whyNotAPicture(picture.name);
    setErrorMessage(reason);
    if (reason) {
      picker.value = ''; // So choosing the same file again counts as a change.
      return;
    }

    setIsAdding(true);
    try {
      const map = await addMap(titleFromFileName(picture.name), picture, folderId);
      goToMap(map.id);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    } finally {
      setIsAdding(false);
      picker.value = '';
    }
  }

  return (
    <div className="add-map">
      {isAdding && (
        <span className="add-map__status" role="status">
          Large maps can take a minute.
        </span>
      )}
      {errorMessage && (
        <span className="add-map__status add-map__status--error" role="alert">
          {errorMessage}
        </span>
      )}
      <button
        type="button"
        className="button"
        disabled={isAdding}
        onClick={() => filePicker.current?.click()}
      >
        {isAdding ? 'Adding map…' : 'Add map'}
      </button>
      <input
        ref={filePicker}
        type="file"
        accept={OFFERED_FILES}
        aria-label="Map image"
        hidden
        onChange={handleFileChosen}
      />
    </div>
  );
}
