/** The form for naming an area, used for new areas and for renaming. */
import { useState, type FormEvent } from 'react';
import type { ApiError } from '../../shared/api';
import { MAX_TITLE_LENGTH } from '../../shared/map';

interface AreaNameFormProps {
  label: string;
  initialName?: string;
  backLabel: string;
  /** Saves the name. The form shows the message if this fails. */
  onSave: (name: string) => Promise<void>;
  onBack: () => void;
}

export function AreaNameForm({
  label,
  initialName = '',
  backLabel,
  onSave,
  onBack,
}: AreaNameFormProps) {
  const [name, setName] = useState(initialName);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSave(name);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsSaving(false);
    }
  }

  return (
    <form className="tool-card__form" onSubmit={handleSubmit}>
      <label className="tool-card__title" htmlFor="area-name">
        {label}
      </label>
      <input
        id="area-name"
        className="text-input"
        autoFocus
        autoComplete="off"
        maxLength={MAX_TITLE_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onFocus={(event) => event.target.select()}
      />
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tool-card__buttons">
        <button type="submit" className="button" disabled={isSaving || !name.trim()}>
          Save
        </button>
        <button type="button" className="button button--quiet" disabled={isSaving} onClick={onBack}>
          {backLabel}
        </button>
      </div>
    </form>
  );
}
