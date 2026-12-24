/** One map in the list. */
import type { MapListResponse } from '../../shared/api';
import { folderOfMap } from '../../shared/folders';
import type { MapFile } from '../../shared/map';
import { deleteMap, moveMap, renameMap } from '../api';
import { placesToMoveTo } from '../folder-view';
import { mapAddress } from '../navigation';
import { LibraryRow } from './LibraryRow';
import { MapThumbnail } from './MapThumbnail';

interface MapRowProps {
  map: MapFile;
  library: MapListResponse;
  onChanged: () => void;
}

export function MapRow({ map, library, onChanged }: MapRowProps) {
  return (
    <LibraryRow
      kind="map"
      name={map.title}
      detail={`${map.width.toLocaleString()} × ${map.height.toLocaleString()} px`}
      picture={<MapThumbnail map={map} />}
      address={mapAddress(map.id)}
      deleteNote="Its files are kept in the campaign’s deleted-maps folder, in case you want it back."
      folderId={folderOfMap(library, map.id)}
      places={placesToMoveTo(library.folders)}
      onRename={(title) => renameMap(map.id, title)}
      onMove={(folderId) => moveMap(map.id, folderId)}
      onDelete={() => deleteMap(map.id)}
      onChanged={onChanged}
    />
  );
}
