/** Asks which folder something should move to. */
import { useState, type FormEvent } from 'react';
import type { Place } from '../folder-view';

interface MoveFormProps {
  /** What is moving, by name. */
  name: string;
  /** The id of the folder it is in now. `null` is the top level. */
  folderId: string | null;
  places: Place[];
  isSaving: boolean;
  onMove: (folderId: string | null) => void;
  onCancel: () => void;
}

/** A menu choice must be text, so the top level is the empty one. */
const asChoice = (folderId: string | null) => folderId ?? '';

export function MoveForm({ name, folderId, places, isSaving, onMove, onCancel }: MoveFormProps) {
  const [chosen, setChosen] = useState(asChoice(folderId));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onMove(chosen || null);
  }

  return (
    <form className="map-list__move" onSubmit={handleSubmit}>
      <label className="map-list__move-label">
        Move “{name}” to
        <select
          className="text-input"
          autoFocus
          value={chosen}
          onChange={(event) => setChosen(event.target.value)}
        >
          {places.map((place) => (
            <option key={asChoice(place.folderId)} value={asChoice(place.folderId)}>
              {place.label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="button" disabled={isSaving || chosen === asChoice(folderId)}>
        Move
      </button>
      <button type="button" className="button button--quiet" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}
