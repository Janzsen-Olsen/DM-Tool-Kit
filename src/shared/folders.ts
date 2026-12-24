/**
 * The format of `folders.json`: the campaign's folders, and which maps are in them.
 *
 * Folders only sort the list of maps. The map files stay where they are on disk and know
 * nothing about folders, so sorting cannot damage a map or break a link to one.
 *
 * Wherever the kit names a folder, `null` means the top level, outside every folder.
 */
import { z } from 'zod';
import { ID_PATTERN, MAX_TITLE_LENGTH, PIN_IMAGE_PATTERN } from './map';

/** Bumped only when the file format changes in a way old files need converting for. */
export const CURRENT_FOLDERS_FORMAT_VERSION = 1;

/** Colors are written like `#c9a35b`: two digits each for red, green and blue. */
export const FOLDER_COLOR_PATTERN = /^#[0-9a-f]{6}$/;

const idSchema = z.string().regex(ID_PATTERN, 'An id may only use a-z, 0-9 and single dashes.');

export const folderSchema = z.object({
  /** Permanent, so renaming a folder does not affect what is in it. */
  id: idSchema,
  /** The name the DM sees. */
  name: z.string().trim().min(1, 'The folder needs a name.').max(MAX_TITLE_LENGTH),
  /** The id of the folder this one is inside. */
  parent: idSchema.nullable(),
  /** The DM's own color, or `null` for the standard one. */
  color: z.string().regex(FOLDER_COLOR_PATTERN, 'That is not a color.').nullable().default(null),
  /**
   * The DM's own picture, or `null` for the folder drawing. It is a file name in
   * `pin-images/`, because pins and folders share the same pictures.
   */
  image: z.string().regex(PIN_IMAGE_PATTERN, 'That is not a picture.').nullable().default(null),
});

export type Folder = z.infer<typeof folderSchema>;

export const foldersFileSchema = z.object({
  /** Which version of this format the file was written in. */
  formatVersion: z.literal(CURRENT_FOLDERS_FORMAT_VERSION),
  folders: z
    .array(folderSchema)
    .refine(
      (folders) => folders.every(({ id }) => folderPath(folders, id)[0]?.parent === null),
      'Every folder must lead back up to the top level.',
    ),
  /** Which folder each map is in: map id, then folder id. Maps left out are at the top. */
  places: z.record(idSchema, idSchema),
});

export type FoldersFile = z.infer<typeof foldersFileSchema>;

/** The folders from the top level down to this one, which is last. Empty at the top level. */
export function folderPath(folders: Folder[], id: string | null): Folder[] {
  const path: Folder[] = [];
  let next = folders.find((folder) => folder.id === id);
  while (next && !path.includes(next)) {
    path.unshift(next);
    const { parent } = next;
    next = folders.find((folder) => folder.id === parent);
  }
  return path;
}

/** The folder a map is in. A map whose folder is missing counts as at the top level. */
export function folderOfMap(
  { folders, places }: Pick<FoldersFile, 'folders' | 'places'>,
  mapId: string,
): string | null {
  const place = places[mapId];
  return folders.find((folder) => folder.id === place)?.id ?? null;
}
