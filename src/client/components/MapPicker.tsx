/** Lets the DM choose which map an area or pin opens, or none. */
import { useState } from 'react';
import type { ApiError, MapListResponse } from '../../shared/api';
import { MapChoices } from './MapChoices';

interface MapPickerProps {
  /** Every map and folder in the campaign, or undefined while the list is loading. */
  library: MapListResponse | undefined;
  /** The id of the map the area is on, which it cannot open. */
  mapId: string;
  /** The id of the map it opens now, if any. */
  current: string | undefined;
  /** Saves the choice. Undefined means it opens no map. */
  onChoose: (mapId: string | undefined) => Promise<void>;
  onCancel: () => void;
}

export function MapPicker({ library, mapId, current, onChoose, onCancel }: MapPickerProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function choose(chosenMapId: string | undefined) {
    setErrorMessage(undefined);
    setIsSaving(true);
    try {
      await onChoose(chosenMapId);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsSaving(false);
    }
  }

  const isOnlyMap = library?.maps.every((map) => map.id === mapId);

  return (
    <>
      <p className="tool-card__title">Which map should it open?</p>
      {!library && <p className="tool-card__text">Loading your maps…</p>}
      {isOnlyMap && (
        <p className="tool-card__text">
          This is your only map so far. Add another from “All maps”, then come back to link it.
        </p>
      )}
      {library && !isOnlyMap && (
        <MapChoices
          library={library}
          mapId={mapId}
          current={current}
          isSaving={isSaving}
          onChoose={(chosen) => void choose(chosen)}
        />
      )}
      {errorMessage && (
        <p className="tool-card__error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="tool-card__buttons">
        {current && (
          <button
            type="button"
            className="button button--quiet"
            disabled={isSaving}
            onClick={() => void choose(undefined)}
          >
            Remove link
          </button>
        )}
        <button type="button" className="button button--quiet" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </>
  );
}
