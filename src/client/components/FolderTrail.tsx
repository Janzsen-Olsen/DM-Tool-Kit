/** Which folder the list shows: a link to all maps and to each folder above it, then its name. */
import { folderPath, type Folder } from '../../shared/folders';
import { TOP_LEVEL_NAME } from '../folder-view';
import { folderAddress } from '../navigation';

interface FolderTrailProps {
  folders: Folder[];
  openFolderId: string | null;
}

export function FolderTrail({ folders, openFolderId }: FolderTrailProps) {
  const path = folderPath(folders, openFolderId);
  const openFolder = path.at(-1);

  return (
    <nav className="map-trail map-trail--wrapping" aria-label="Folders above">
      {openFolder && (
        <a className="map-trail__link" href={folderAddress(null)}>
          {TOP_LEVEL_NAME}
        </a>
      )}
      {path.slice(0, -1).map((folder) => (
        <a key={folder.id} className="map-trail__link" href={folderAddress(folder.id)}>
          {folder.name}
        </a>
      ))}
      <h2 id="maps-heading" className="panel__title">
        {openFolder?.name ?? TOP_LEVEL_NAME}
      </h2>
    </nav>
  );
}
