/** Lets the DM pick a picture from their computer, adds it, then opens the new map. */
import { useRef, useState, type ChangeEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { addMap } from '../api';
import { goToMap } from '../navigation';

export function AddMapButton() {
  const filePicker = useRef<HTMLInputElement>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.target;
    const picture = picker.files?.[0];
    if (!picture) return;

    setIsAdding(true);
    setErrorMessage(undefined);
    try {
      const map = await addMap(titleFromFileName(picture.name), picture);
      goToMap(map.id);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    } finally {
      setIsAdding(false);
      picker.value = ''; // So choosing the same file again counts as a change.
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
        accept="image/png,image/jpeg,image/webp"
        aria-label="Map image"
        hidden
        onChange={handleFileChosen}
      />
    </div>
  );
}

/** Turns "Shattered_Coast.png" into "Shattered Coast". */
function titleFromFileName(fileName: string): string {
  const title = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/_+/g, ' ')
    .trim();
  return title.slice(0, 120) || 'Untitled map';
}
