/** Lets the DM give a folder a color and a picture. Each choice is saved right away. */
import type { Folder } from '../../shared/folders';
import { changeFolder } from '../api';
import { ColorPicker } from './ColorPicker';
import { FolderIcon } from './FolderIcon';
import { PicturePicker } from './PicturePicker';

interface FolderLookFormProps {
  folder: Folder;
  /** Called after each saved choice, so the list can be loaded again. */
  onChanged: () => void;
  onDone: () => void;
}

export function FolderLookForm({ folder, onChanged, onDone }: FolderLookFormProps) {
  async function save(look: Partial<Pick<Folder, 'color' | 'image'>>) {
    await changeFolder(folder.id, look);
    onChanged();
  }

  return (
    <div className="look-form" role="group" aria-label={`Customize ${folder.name}`}>
      <ColorPicker current={folder.color} onChoose={(color) => save({ color })} />
      <PicturePicker
        standardName="Folder drawing"
        standardDrawing={<FolderIcon color={folder.color} />}
        current={folder.image ?? undefined}
        onChoose={(image) => save({ image: image ?? null })}
        onDone={onDone}
      />
    </div>
  );
}
