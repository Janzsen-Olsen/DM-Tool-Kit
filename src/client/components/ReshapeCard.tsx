/** Shown while the DM reshapes an outline or moves a pin: what to do, and Save or Cancel. */
import { useState } from 'react';
import type { ApiError } from '../../shared/api';
import type { Area } from '../../shared/map';

interface ReshapeCardProps {
  area: Area;
  /** Saves the new shape. The card shows the message if this fails. */
  onSave: () => Promise<void>;
  onCancel: () => void;
}

export function ReshapeCard({ area, onSave, onCancel }: ReshapeCardProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const isPin = area.shape === 'pin';

  async function handleSave() {
    setIsSaving(true);
    try {
      await onSave();
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsSaving(false);
    }
  }

  return (
    <section className="tool-card" aria-label={isPin ? 'Moving a pin' : 'Reshaping an area'}>
      <p className="tool-card__title">
        {isPin ? 'Moving' : 'Reshaping'} “{area.name}”
      </p>
      <p className="tool-card__text">
        {isPin
          ? 'Drag the pin, or click its new spot.'
          : 'Drag a corner to move it. Drag a small dot to add a corner there. Double-click a corner to remove it.'}
      </p>
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tool-card__buttons">
        <button
          type="button"
          className="button"
          disabled={isSaving}
          onClick={() => void handleSave()}
        >
          Save
        </button>
        <button
          type="button"
          className="button button--quiet"
          disabled={isSaving}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}
