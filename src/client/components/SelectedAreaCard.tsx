/** Shown when an area or pin is clicked: its name, and buttons to change or delete it. */
import { useState } from 'react';
import type { ApiError } from '../../shared/api';
import type { Area } from '../../shared/map';
import { AreaNameForm } from './AreaNameForm';
import { PinPicturePicker } from './PinPicturePicker';

interface SelectedAreaCardProps {
  area: Area;
  onRename: (name: string) => Promise<void>;
  /** Only used for pins. */
  onPictureChange: (image: string | undefined) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function SelectedAreaCard({
  area,
  onRename,
  onPictureChange,
  onDelete,
}: SelectedAreaCardProps) {
  const isPin = area.shape === 'pin';
  const [mode, setMode] = useState<'viewing' | 'renaming' | 'choosing-picture' | 'deleting'>(
    'viewing',
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleRename(name: string) {
    await onRename(name);
    setMode('viewing');
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      await onDelete();
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsDeleting(false);
    }
  }

  return (
    <section className="tool-card" aria-label={area.name}>
      {mode === 'viewing' && (
        <>
          <h2 className="tool-card__name">{area.name}</h2>
          <div className="tool-card__buttons">
            <button
              type="button"
              className="button button--quiet"
              onClick={() => setMode('renaming')}
            >
              Rename
            </button>
            {isPin && (
              <button
                type="button"
                className="button button--quiet"
                onClick={() => setMode('choosing-picture')}
              >
                Picture
              </button>
            )}
            <button
              type="button"
              className="button button--quiet"
              onClick={() => setMode('deleting')}
            >
              Delete
            </button>
          </div>
        </>
      )}

      {mode === 'renaming' && (
        <AreaNameForm
          label={isPin ? 'Rename this pin' : 'Rename this area'}
          initialName={area.name}
          backLabel="Cancel"
          onSave={handleRename}
          onBack={() => setMode('viewing')}
        />
      )}

      {mode === 'choosing-picture' && area.shape === 'pin' && (
        <PinPicturePicker
          current={area.image}
          onChoose={onPictureChange}
          onDone={() => setMode('viewing')}
        />
      )}

      {mode === 'deleting' && (
        <>
          <p className="tool-card__title">Delete “{area.name}”?</p>
          <p className="tool-card__text">
            {isPin ? 'The pin' : 'Its outline'} is erased for good. The map stays.
          </p>
          {errorMessage && (
            <p className="tool-card__error" role="alert">
              {errorMessage}
            </p>
          )}
          <div className="tool-card__buttons">
            <button
              type="button"
              className="button button--danger"
              disabled={isDeleting}
              onClick={() => void handleDelete()}
            >
              Delete {isPin ? 'pin' : 'area'}
            </button>
            <button
              type="button"
              className="button button--quiet"
              autoFocus
              onClick={() => setMode('viewing')}
            >
              Keep it
            </button>
          </div>
        </>
      )}
    </section>
  );
}
