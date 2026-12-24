/**
 * Lets the DM choose how a pin looks: the standard pin, a picture added before on any map,
 * or a new one. A new picture joins the list, so it only has to be uploaded once.
 */
import { useRef, useState, type ChangeEvent } from 'react';
import { pinImageUrl, type ApiError } from '../../shared/api';
import { addPinImage, usePinImages } from '../api';
import { PICTURE_FILES, whyNotForAPin } from '../picked-file';
import { PIN_SHAPE } from '../pin-icon';

interface PinPicturePickerProps {
  /** The picture the pin has now, or undefined for the standard pin. */
  current: string | undefined;
  /** Saves the pin with this picture, or with the standard look if there is none. */
  onChoose: (image: string | undefined) => Promise<void>;
  onDone: () => void;
}

export function PinPicturePicker({ current, onChoose, onDone }: PinPicturePickerProps) {
  const saved = usePinImages();
  /** Pictures uploaded since the list was loaded. */
  const [justAdded, setJustAdded] = useState<string[]>([]);
  const filePicker = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  // A Set, because uploading a picture that is already in the list gives the same name.
  const savedImages = saved.status === 'loaded' ? saved.data.images : [];
  const images = [...new Set([...justAdded, ...savedImages])];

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

  async function uploadAndChoose(picture: File) {
    const image = await addPinImage(picture);
    setJustAdded((added) => [image, ...added]);
    await onChoose(image);
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const picker = event.target;
    const picture = picker.files?.[0];
    if (!picture) return;

    const reason = whyNotForAPin(picture);
    if (reason) setErrorMessage(reason);
    else await save(() => uploadAndChoose(picture));
    picker.value = ''; // So choosing the same file again counts as a change.
  }

  return (
    <>
      <p className="tool-card__title">Choose a picture</p>
      <div className="picture-list" role="group" aria-label="Pin pictures">
        <button
          type="button"
          className="picture-list__choice"
          aria-label="Standard pin"
          aria-pressed={current === undefined}
          disabled={isSaving}
          onClick={() => void save(() => onChoose(undefined))}
        >
          <svg className="map-pin" viewBox="0 0 28 38" height="34" aria-hidden="true">
            <path d={PIN_SHAPE} />
            <circle cx="14" cy="13" r="4.5" />
          </svg>
        </button>
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            className="picture-list__choice"
            aria-label={`Picture ${index + 1}`}
            aria-pressed={image === current}
            disabled={isSaving}
            onClick={() => void save(() => onChoose(image))}
          >
            <img src={pinImageUrl(image)} alt="" />
          </button>
        ))}
      </div>
      {saved.status === 'failed' && (
        <p className="tool-card__error" role="alert">
          {saved.error.message}
        </p>
      )}
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tool-card__buttons">
        <button type="button" className="button" onClick={onDone}>
          Done
        </button>
        <button
          type="button"
          className="button button--quiet"
          disabled={isSaving}
          onClick={() => filePicker.current?.click()}
        >
          Upload picture
        </button>
      </div>
      <input
        ref={filePicker}
        type="file"
        accept={PICTURE_FILES}
        aria-label="New pin picture"
        hidden
        onChange={handleFileChosen}
      />
    </>
  );
}
