/** Shown when an area or pin is selected: its name, the map it opens, and ways to change it. */
import { useState } from 'react';
import type { ApiError, MapListResponse } from '../../shared/api';
import type { Area, AreaLook } from '../../shared/map';
import { PIN_SHAPE } from '../pin-icon';
import { AreaLink } from './AreaLink';
import { AreaLookForm } from './AreaLookForm';
import { AreaNameForm } from './AreaNameForm';
import { MapPicker } from './MapPicker';
import { PicturePicker } from './PicturePicker';

interface SelectedAreaCardProps {
  area: Area;
  /** The id of the map this area is on. */
  mapId: string;
  /** Every map and folder in the campaign, or undefined while the list is loading. */
  library: MapListResponse | undefined;
  onOpenMap: (mapId: string) => void;
  onRename: (name: string) => Promise<void>;
  /** Starts reshaping an outline or moving a pin. */
  onReshape: () => void;
  /** Shows a look on the map without saving it. Only used for outlines, like `onLookChange`. */
  onLookPreview: (look: AreaLook) => void;
  onLookChange: (look: AreaLook) => Promise<void>;
  /** Only used for pins. */
  onPictureChange: (image: string | undefined) => Promise<void>;
  /** Saves which map the area opens. Undefined means none. */
  onLinkChange: (opens: string | undefined) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function SelectedAreaCard({
  area,
  mapId,
  library,
  onOpenMap,
  onRename,
  onReshape,
  onLookPreview,
  onLookChange,
  onPictureChange,
  onLinkChange,
  onDelete,
}: SelectedAreaCardProps) {
  const isPin = area.shape === 'pin';
  const [mode, setMode] = useState<
    'viewing' | 'renaming' | 'choosing-look' | 'choosing-picture' | 'choosing-map' | 'deleting'
  >('viewing');
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  async function handleRename(name: string) {
    await onRename(name);
    setMode('viewing');
  }

  async function handleLinkChange(opens: string | undefined) {
    await onLinkChange(opens);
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
          <AreaLink
            opens={area.opens}
            allMaps={library?.maps}
            onOpenMap={onOpenMap}
            onChange={() => setMode('choosing-map')}
          />
          <div className="tool-card__buttons tool-card__buttons--many">
            <button
              type="button"
              className="button button--quiet"
              onClick={() => setMode('renaming')}
            >
              Rename
            </button>
            <button type="button" className="button button--quiet" onClick={onReshape}>
              {isPin ? 'Move' : 'Reshape'}
            </button>
            {!isPin && (
              <button
                type="button"
                className="button button--quiet"
                onClick={() => setMode('choosing-look')}
              >
                Color
              </button>
            )}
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

      {mode === 'choosing-look' && area.shape === 'outline' && (
        <AreaLookForm
          look={area}
          onPreview={onLookPreview}
          onChange={onLookChange}
          onBack={() => setMode('viewing')}
        />
      )}

      {mode === 'choosing-picture' && area.shape === 'pin' && (
        <PicturePicker
          standardName="Standard pin"
          standardDrawing={
            <svg className="map-pin" viewBox="0 0 28 38" height="34" aria-hidden="true">
              <path d={PIN_SHAPE} />
              <circle cx="14" cy="13" r="4.5" />
            </svg>
          }
          current={area.image}
          onChoose={onPictureChange}
          onDone={() => setMode('viewing')}
        />
      )}

      {mode === 'choosing-map' && (
        <MapPicker
          library={library}
          mapId={mapId}
          current={area.opens}
          onChoose={handleLinkChange}
          onCancel={() => setMode('viewing')}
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
