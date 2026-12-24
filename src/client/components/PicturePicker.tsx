/**
 * Lets the DM choose a picture for a pin or folder: the standard drawing, a picture added
 * before for any of them, or a new one. A new picture joins the list, so it only has to be uploaded once.
 */
import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { pinImageUrl, type ApiError } from '../../shared/api';
import { addPinImage, usePinImages } from '../api';
import { PICTURE_FILES, whyTooLarge } from '../picked-file';

interface PicturePickerProps {
  /** What the standard drawing is called, such as "Standard pin". */
  standardName: string;
  standardDrawing: ReactNode;
  /** The picture it has now, or undefined for the standard drawing. */
  current: string | undefined;
  /** Saves this picture, or with the standard look if there is none. */
  onChoose: (image: string | undefined) => Promise<void>;
  onDone: () => void;
}

export function PicturePicker({
  standardName,
  standardDrawing,
  current,
  onChoose,
  onDone,
}: PicturePickerProps) {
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

    const reason = whyTooLarge(picture);
    if (reason) setErrorMessage(reason);
    else await save(() => uploadAndChoose(picture));
    picker.value = ''; // So choosing the same file again counts as a change.
  }

  return (
    <>
      <p className="tool-card__title">Choose a picture</p>
      <div className="picture-list" role="group" aria-label="Pictures">
        <button
          type="button"
          className="picture-list__choice"
          aria-label={standardName}
          aria-pressed={current === undefined}
          disabled={isSaving}
          onClick={() => void save(() => onChoose(undefined))}
        >
          {standardDrawing}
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
        aria-label="New picture"
        hidden
        onChange={handleFileChosen}
      />
    </>
  );
}
