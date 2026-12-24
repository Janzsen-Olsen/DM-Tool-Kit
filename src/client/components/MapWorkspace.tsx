/**
 * An open map and the tools for its areas. This part remembers what the DM is doing
 * (looking, tracing an outline, or naming one) and saves the result.
 */
import { useState } from 'react';
import type { MapFile, MapPoint } from '../../shared/map';
import { deleteArea, saveArea } from '../api';
import { newAreaId } from '../outline';
import { AreaNameForm } from './AreaNameForm';
import { DrawingCard } from './DrawingCard';
import { MapViewer } from './MapViewer';
import type { OutlineDraft } from './OutlineDraftLayer';
import { SelectedAreaCard } from './SelectedAreaCard';

export function MapWorkspace({ initialMap }: { initialMap: MapFile }) {
  const [map, setMap] = useState(initialMap);
  const [selectedAreaId, setSelectedAreaId] = useState<string>();
  const [areasShown, setAreasShown] = useState(false);
  const [draft, setDraft] = useState<OutlineDraft>();
  const selectedArea = map.areas.find((area) => area.id === selectedAreaId);

  function startDrawing() {
    setSelectedAreaId(undefined);
    setDraft({ points: [], isClosed: false });
  }

  function handleMapClick(point: MapPoint) {
    if (!draft) setSelectedAreaId(undefined);
    else if (!draft.isClosed) setDraft({ ...draft, points: [...draft.points, point] });
  }

  async function saveDraft(name: string, points: MapPoint[]) {
    const id = newAreaId();
    setMap(await saveArea(map.id, { id, name, shape: 'outline', points }));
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
        onDraftClose={() => draft && setDraft({ ...draft, isClosed: true })}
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
            <button type="button" className="button" onClick={startDrawing}>
              Draw area
            </button>
          )}
        </div>
        {draft && !draft.isClosed && (
          <DrawingCard
            pointCount={draft.points.length}
            onUndo={() => setDraft({ ...draft, points: draft.points.slice(0, -1) })}
            onFinish={() => setDraft({ ...draft, isClosed: true })}
            onCancel={() => setDraft(undefined)}
          />
        )}
        {draft?.isClosed && (
          <section className="tool-card" aria-label="Name the new area">
            <AreaNameForm
              label="Name this area"
              backLabel="Keep drawing"
              onSave={(name) => saveDraft(name, draft.points)}
              onBack={() => setDraft({ ...draft, isClosed: false })}
            />
          </section>
        )}
        {selectedArea && (
          <SelectedAreaCard
            key={selectedArea.id}
            area={selectedArea}
            onRename={async (name) => setMap(await saveArea(map.id, { ...selectedArea, name }))}
            onDelete={async () => setMap(await deleteArea(map.id, selectedArea.id))}
          />
        )}
      </div>
    </div>
  );
}
