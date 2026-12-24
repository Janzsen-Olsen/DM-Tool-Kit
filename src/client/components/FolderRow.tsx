/** One folder in the list. */
import type { MapListResponse } from '../../shared/api';
import type { Folder } from '../../shared/folders';
import { changeFolder, deleteFolder } from '../api';
import { contentsText, placesToMoveTo } from '../folder-view';
import { folderAddress } from '../navigation';
import { FolderIcon } from './FolderIcon';
import { FolderLookForm } from './FolderLookForm';
import { LibraryRow } from './LibraryRow';

interface FolderRowProps {
  folder: Folder;
  library: MapListResponse;
  onChanged: () => void;
}

export function FolderRow({ folder, library, onChanged }: FolderRowProps) {
  return (
    <LibraryRow
      kind="folder"
      name={folder.name}
      detail={contentsText(library, folder.id)}
      picture={<FolderIcon color={folder.color} image={folder.image} />}
      address={folderAddress(folder.id)}
      deleteNote="Nothing inside it is deleted. Its maps and folders move up a level."
      folderId={folder.parent}
      places={placesToMoveTo(library.folders, folder.id)}
      onRename={(name) => changeFolder(folder.id, { name })}
      onMove={(parent) => changeFolder(folder.id, { parent })}
      onDelete={() => deleteFolder(folder.id)}
      onChanged={onChanged}
      renderLookForm={(onDone) => (
        <FolderLookForm folder={folder} onChanged={onChanged} onDone={onDone} />
      )}
    />
  );
}
