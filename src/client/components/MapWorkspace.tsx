/**
 * An open map and the tools for its areas. This part remembers what the DM is doing
 * (looking, adding an area, naming it, editing or reshaping) and saves the result.
 */
import { useMemo, useState } from 'react';
import type { MapListResponse } from '../../shared/api';
import type { Area, AreaLook, MapFile, MapPoint } from '../../shared/map';
import { deleteArea, saveArea } from '../api';
import { newAreaId } from '../outline';
import { canShow, startShowing } from '../show-mode';
import { AreaNameForm } from './AreaNameForm';
import { AreasMenu } from './AreasMenu';
import type { AreaDraft } from './DraftLayer';
import { DrawingCard } from './DrawingCard';
import { EditAreasCard } from './EditAreasCard';
import { FullscreenButton } from './FullscreenButton';
import { MapViewer } from './MapViewer';
import { PlacePinCard } from './PlacePinCard';
import { ReshapeCard } from './ReshapeCard';
import { SelectedAreaCard } from './SelectedAreaCard';

interface MapWorkspaceProps {
  initialMap: MapFile;
  /** Every map and folder in the campaign, or undefined while the list is loading. */
  library: MapListResponse | undefined;
  /** True in show mode, when clicking an area must not bring up its card. */
  isShowing: boolean;
  onOpenMap: (mapId: string) => void;
}

export function MapWorkspace({ initialMap, library, isShowing, onOpenMap }: MapWorkspaceProps) {
  const [map, setMap] = useState(initialMap);
  const [selectedAreaId, setSelectedAreaId] = useState<string>();
  const [areasShown, setAreasShown] = useState(false);
  /**
   * While editing, new areas can be added, and clicking a linked area shows its card
   * instead of opening its map.
   */
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<AreaDraft>();
  /** The area being reshaped or moved, as it looks so far. Saved only when the DM says so. */
  const [reshaping, setReshaping] = useState<Area>();
  /** How the selected area looks while its shading slider is moving, before it is saved. */
  const [lookPreview, setLookPreview] = useState<AreaLook>();
  const isIdle = !draft && !reshaping;
  const selectedArea = map.areas.find((area) => area.id === selectedAreaId);

  /** The map as it is drawn, which is the saved one unless a look is being tried out. */
  const shownMap = useMemo(() => {
    if (!lookPreview) return map;
    const areas = map.areas.map((area) =>
      area.id === selectedAreaId ? { ...area, ...lookPreview } : area,
    );
    return { ...map, areas };
  }, [map, selectedAreaId, lookPreview]);

  function startAdding(shape: Area['shape']) {
    setSelectedAreaId(undefined);
    setDraft({ shape, points: [], isPlaced: false });
  }

  function handleAreaClick(areaId: string) {
    const opens = map.areas.find((area) => area.id === areaId)?.opens;
    // If the linked map was deleted, the card says so. Until the list loads, assume not.
    const canOpen = !library || library.maps.some((each) => each.id === opens);
    if (opens && canOpen && !isEditing) onOpenMap(opens);
    else if (!isShowing) setSelectedAreaId(areaId);
  }

  /** Players should see the map untouched, so everything of the DM's is put away first. */
  function handleShow() {
    setSelectedAreaId(undefined);
    setAreasShown(false);
    startShowing();
  }

  function switchEditing(isOn: boolean) {
    setIsEditing(isOn);
    setSelectedAreaId(undefined);
  }

  function handleMapClick(point: MapPoint) {
    if (reshaping) {
      if (reshaping.shape === 'pin') setReshaping({ ...reshaping, points: [point] });
    } else if (!draft) {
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
        map={shownMap}
        selectedAreaId={selectedAreaId}
        areasShown={areasShown || isEditing}
        draft={draft}
        reshaping={reshaping}
        onAreaClick={handleAreaClick}
        onMapClick={handleMapClick}
        onDraftClose={() => draft && setDraft({ ...draft, isPlaced: true })}
        onReshape={(points) => reshaping && setReshaping({ ...reshaping, points })}
      />

      <div className="map-workspace__tools">
        {isIdle && !isEditing && (
          <div className="map-workspace__buttons">
            <AreasMenu
              areasShown={areasShown}
              onToggleShown={() => setAreasShown(!areasShown)}
              onEdit={() => switchEditing(true)}
              onDropPin={() => startAdding('pin')}
            />
            {canShow && <FullscreenButton onClick={handleShow} />}
          </div>
        )}
        {isIdle && isEditing && (
          <EditAreasCard
            onDrawArea={() => startAdding('outline')}
            onDropPin={() => startAdding('pin')}
            onDone={() => switchEditing(false)}
          />
        )}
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
        {reshaping && (
          <ReshapeCard
            area={reshaping}
            onSave={async () => {
              setMap(await saveArea(map.id, reshaping));
              setReshaping(undefined);
            }}
            onCancel={() => setReshaping(undefined)}
          />
        )}
        {selectedArea && !reshaping && (
          <SelectedAreaCard
            key={selectedArea.id}
            area={selectedArea}
            mapId={map.id}
            library={library}
            onOpenMap={onOpenMap}
            onRename={async (name) => setMap(await saveArea(map.id, { ...selectedArea, name }))}
            onReshape={() => setReshaping(selectedArea)}
            onLookPreview={setLookPreview}
            onLookChange={async (look) => {
              try {
                setMap(await saveArea(map.id, { ...selectedArea, ...look }));
              } finally {
                setLookPreview(undefined);
              }
            }}
            onPictureChange={async (image) => {
              if (selectedArea.shape !== 'pin') return;
              setMap(await saveArea(map.id, { ...selectedArea, image }));
            }}
            onLinkChange={async (opens) =>
              setMap(await saveArea(map.id, { ...selectedArea, opens }))
            }
            onDelete={async () => setMap(await deleteArea(map.id, selectedArea.id))}
          />
        )}
      </div>
    </div>
  );
}
