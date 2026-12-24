/** Lets the DM put their own picture on a pin, change it, or go back to the standard pin. */
import { useRef, useState, type ChangeEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { addPinImage } from '../api';
import { PICTURE_FILES, whyNotForAPin } from '../picked-file';

interface PinPictureButtonsProps {
  hasPicture: boolean;
  /** Saves the pin with this picture, or with the standard look if there is none. */
  onChange: (image: string | undefined) => Promise<void>;
}

export function PinPictureButtons({ hasPicture, onChange }: PinPictureButtonsProps) {
  const filePicker = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function save(change: () => Promise<void>) {
    setErrorMessage(undefined);
    setIsSaving(true);
    try {
      await change();
    } catch (error) {
      setErrorMessage((error as ApiError).message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.target;
    const picture = picker.files?.[0];
    if (!picture) return;

    const reason = whyNotForAPin(picture);
    if (reason) setErrorMessage(reason);
    else await save(async () => onChange(await addPinImage(picture)));
    picker.value = ''; // So choosing the same file again counts as a change.
  }

  return (
    <>
      <div className="tool-card__buttons">
        <button
          type="button"
          className="button button--quiet"
          disabled={isSaving}
          onClick={() => filePicker.current?.click()}
        >
          {hasPicture ? 'Change picture' : 'Add picture'}
        </button>
        {hasPicture && (
          <button
            type="button"
            className="button button--quiet"
            disabled={isSaving}
            onClick={() => void save(() => onChange(undefined))}
          >
            Remove picture
          </button>
        )}
      </div>
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <input
        ref={filePicker}
        type="file"
        accept={PICTURE_FILES}
        aria-label="Pin picture"
        hidden
        onChange={handleFileChosen}
      />
    </>
  );
}
