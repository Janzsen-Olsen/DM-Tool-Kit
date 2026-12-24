/**
 * An open map and the tools for its areas. This part remembers what the DM is doing
 * (looking, adding an area, or naming it) and saves the result.
 */
import { useState } from 'react';
import type { Area, MapFile, MapPoint } from '../../shared/map';
import { deleteArea, saveArea } from '../api';
import { newAreaId } from '../outline';
import { AreaNameForm } from './AreaNameForm';
import type { AreaDraft } from './DraftLayer';
import { DrawingCard } from './DrawingCard';
import { MapViewer } from './MapViewer';
import { PlacePinCard } from './PlacePinCard';
import { SelectedAreaCard } from './SelectedAreaCard';

export function MapWorkspace({ initialMap }: { initialMap: MapFile }) {
  const [map, setMap] = useState(initialMap);
  const [selectedAreaId, setSelectedAreaId] = useState<string>();
  const [areasShown, setAreasShown] = useState(false);
  const [draft, setDraft] = useState<AreaDraft>();
  const selectedArea = map.areas.find((area) => area.id === selectedAreaId);

  function startAdding(shape: Area['shape']) {
    setSelectedAreaId(undefined);
    setDraft({ shape, points: [], isPlaced: false });
  }

  function handleMapClick(point: MapPoint) {
    if (!draft) {
      setSelectedAreaId(undefined);
    } else if (draft.shape === 'pin') {
      setDraft({ ...draft, points: [point], isPlaced: true }); // Clicking again moves it.
    } else if (!draft.isPlaced) {
      setDraft({ ...draft, points: [...draft.points, point] });
    }
  }

  async function saveDraft(name: string, { shape, points }: AreaDraft) {
    const id = newAreaId();
    setMap(await saveArea(map.id, { id, name, shape, points }));
    setDraft(undefined);
    setSelectedAreaId(id);
  }

  return (
    <div className="map-workspace">
      <MapViewer
        map={map}
        selectedAreaId={selectedAreaId}
        areasShown={areasShown}
        draft={draft}
        onAreaClick={setSelectedAreaId}
        onMapClick={handleMapClick}
        onDraftClose={() => draft && setDraft({ ...draft, isPlaced: true })}
      />

      <div className="map-workspace__tools">
        <div className="map-workspace__buttons">
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setAreasShown(!areasShown)}
          >
            {areasShown ? 'Hide areas' : 'Show areas'}
          </button>
          {!draft && (
            <>
              <button type="button" className="button" onClick={() => startAdding('outline')}>
                Draw area
              </button>
              <button type="button" className="button" onClick={() => startAdding('pin')}>
                Drop pin
              </button>
            </>
          )}
        </div>
        {draft?.shape === 'pin' && !draft.isPlaced && (
          <PlacePinCard onCancel={() => setDraft(undefined)} />
        )}
        {draft?.shape === 'outline' && !draft.isPlaced && (
          <DrawingCard
            pointCount={draft.points.length}
            onUndo={() => setDraft({ ...draft, points: draft.points.slice(0, -1) })}
            onFinish={() => setDraft({ ...draft, isPlaced: true })}
            onCancel={() => setDraft(undefined)}
          />
        )}
        {draft?.isPlaced && (
          <section className="tool-card" aria-label="Name the new area or pin">
            <AreaNameForm
              label={draft.shape === 'pin' ? 'Name this pin' : 'Name this area'}
              backLabel={draft.shape === 'pin' ? 'Cancel' : 'Keep drawing'}
              onSave={(name) => saveDraft(name, draft)}
              onBack={() =>
                setDraft(draft.shape === 'pin' ? undefined : { ...draft, isPlaced: false })
              }
            />
          </section>
        )}
        {selectedArea && (
          <SelectedAreaCard
            key={selectedArea.id}
            area={selectedArea}
            onRename={async (name) => setMap(await saveArea(map.id, { ...selectedArea, name }))}
            onPictureChange={async (image) => {
              if (selectedArea.shape !== 'pin') return;
              setMap(await saveArea(map.id, { ...selectedArea, image }));
            }}
            onDelete={async () => setMap(await deleteArea(map.id, selectedArea.id))}
          />
        )}
      </div>
    </div>
  );
}
