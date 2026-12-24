/**
 * The map file format.
 *
 * Each map in a campaign is two files in the `maps/` folder: the picture itself, and a
 * small JSON file with the same name that describes it. This file defines the JSON one.
 *
 * It also holds the tile numbers that the server (which cuts the tiles) and the viewer
 * (which asks for them) must agree on.
 */
import { z } from 'zod';

/** Bumped only when the file format changes in a way old files need converting for. */
export const CURRENT_MAP_FORMAT_VERSION = 1;

/** Map ids become file names and web addresses, so only these characters are allowed. */
const MAP_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A plain file name with an ending we can open. No folders, so it cannot point elsewhere. */
const IMAGE_NAME_PATTERN = /^[a-z0-9-]+\.(png|jpg|webp)$/;

/** The longest title a map can have, in characters. */
export const MAX_TITLE_LENGTH = 120;

export const mapSchema = z.object({
  /** Which version of this format the file was written in. */
  formatVersion: z.literal(CURRENT_MAP_FORMAT_VERSION),
  /** Permanent. Later features refer to a map by this id, so it never changes. */
  id: z.string().regex(MAP_ID_PATTERN, 'The id may only use a-z, 0-9 and single dashes.'),
  /** The name the DM sees. */
  title: z.string().trim().min(1, 'The map needs a title.').max(MAX_TITLE_LENGTH),
  /** The picture's file name inside the `maps/` folder. */
  image: z.string().regex(IMAGE_NAME_PATTERN, 'The image must be a .png, .jpg or .webp file name.'),
  /** The picture's size in pixels. */
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export type MapFile = z.infer<typeof mapSchema>;

export function isMapId(text: string): boolean {
  return MAP_ID_PATTERN.test(text);
}

/** Tiles are squares this many pixels wide. */
export const TILE_SIZE = 256;

/**
 * The zoom level at which tiles show the picture at full size. Level 0 fits the whole
 * map in one tile, and each level after it is twice as detailed.
 */
export function fullSizeZoom(size: { width: number; height: number }): number {
  const longestSide = Math.max(size.width, size.height);
  return Math.max(0, Math.ceil(Math.log2(longestSide / TILE_SIZE)));
}
