/** Lets the DM choose which map an area or pin opens, or none. */
import { useState } from 'react';
import type { ApiError } from '../../shared/api';
import type { MapFile } from '../../shared/map';
import { MapThumbnail } from './MapThumbnail';

interface MapPickerProps {
  /** The maps to choose from, or undefined while the list is loading. */
  maps: MapFile[] | undefined;
  /** The id of the map it opens now, if any. */
  current: string | undefined;
  /** Saves the choice. Undefined means it opens no map. */
  onChoose: (mapId: string | undefined) => Promise<void>;
  onCancel: () => void;
}

export function MapPicker({ maps, current, onChoose, onCancel }: MapPickerProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function choose(mapId: string | undefined) {
    setErrorMessage(undefined);
    setIsSaving(true);
    try {
      await onChoose(mapId);
    } catch (error) {
      setErrorMessage((error as ApiError).message);
      setIsSaving(false);
    }
  }

  return (
    <>
      <p className="tool-card__title">Which map should it open?</p>
      {!maps && <p className="tool-card__text">Loading your maps…</p>}
      {maps?.length === 0 && (
        <p className="tool-card__text">
          This is your only map so far. Add another from “All maps”, then come back to link it.
        </p>
      )}
      {maps && maps.length > 0 && (
        <div className="map-choices" role="group" aria-label="Maps">
          {maps.map((map) => (
            <button
              key={map.id}
              type="button"
              className="map-choices__choice"
              aria-pressed={map.id === current}
              disabled={isSaving}
              onClick={() => void choose(map.id)}
            >
              <MapThumbnail map={map} />
              <span>{map.title}</span>
            </button>
          ))}
        </div>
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
