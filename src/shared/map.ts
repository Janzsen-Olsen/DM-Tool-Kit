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

/** Ids become file names and web addresses, so only these characters are allowed. */
export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A plain file name with an ending we can open. No folders, so it cannot point elsewhere. */
const IMAGE_NAME_PATTERN = /^[a-z0-9-]+\.(png|jpg|webp)$/;

/** The longest title a map can have, in characters. */
export const MAX_TITLE_LENGTH = 120;

/**
 * A spot on the map, as a share of its width and height: 0 is the left or top edge and
 * 1 is the right or bottom edge. Swapping in a larger export keeps every spot in place.
 */
const pointSchema = z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });

export type MapPoint = z.infer<typeof pointSchema>;

/** The fewest points that enclose any space. */
export const MIN_OUTLINE_POINTS = 3;

/** Pictures for pins and folders are named by the server from what is in them. No folders allowed. */
export const PIN_IMAGE_PATTERN = /^[0-9a-f]{16}\.webp$/;

/** Colors are written like `#c9a35b`: two digits each for red, green and blue. */
export const COLOR_PATTERN = /^#[0-9a-f]{6}$/;

export function isPinImageName(text: string): boolean {
  return PIN_IMAGE_PATTERN.test(text);
}

/** What every area has, however it is marked. */
const areaBasics = {
  /** Permanent, like a map's id. Only unique within its own map. */
  id: z.string().regex(ID_PATTERN, 'The area id may only use a-z, 0-9 and single dashes.'),
  /** The name the DM sees. */
  name: z.string().trim().min(1, 'The area needs a name.').max(MAX_TITLE_LENGTH),
  /**
   * The id of the map that clicking the area opens, if any. That map may since have been
   * deleted. The link is kept, so it works again if the map is brought back.
   */
  opens: z.string().regex(ID_PATTERN, 'That is not a map id.').optional(),
};

/** A named part of a map that the DM can click, marked in one of two ways. */
export const areaSchema = z.discriminatedUnion('shape', [
  z.object({
    ...areaBasics,
    /** A traced border, for places with a size, such as a kingdom. */
    shape: z.literal('outline'),
    /** The corners, in the order they were drawn. The last one joins up with the first. */
    points: z.array(pointSchema).min(MIN_OUTLINE_POINTS, 'An outline needs 3 points or more.'),
    /** The DM's own color. Left out for the standard one. */
    color: z.string().regex(COLOR_PATTERN, 'That is not a color.').optional(),
    /** How strong the shading is, from 0 (see-through) to 1 (solid). Left out for standard. */
    shading: z.number().min(0).max(1).optional(),
  }),
  z.object({
    ...areaBasics,
    /** A marker on one spot, such as a city or a mountain. */
    shape: z.literal('pin'),
    /** The one spot the pin's tip touches. */
    points: z.array(pointSchema).length(1, 'A pin needs exactly 1 point.'),
    /** The DM's own picture, a file name in `pin-images/`. Left out for a standard pin. */
    image: z.string().regex(PIN_IMAGE_PATTERN, 'That is not a pin picture.').optional(),
  }),
]);

export type Area = z.infer<typeof areaSchema>;

/** The parts of an outline that the DM can restyle. */
export type AreaLook = Pick<Extract<Area, { shape: 'outline' }>, 'color' | 'shading'>;

export const mapSchema = z.object({
  /** Which version of this format the file was written in. */
  formatVersion: z.literal(CURRENT_MAP_FORMAT_VERSION),
  /** Permanent. Later features refer to a map by this id, so it never changes. */
  id: z.string().regex(ID_PATTERN, 'The id may only use a-z, 0-9 and single dashes.'),
  /** The name the DM sees. */
  title: z.string().trim().min(1, 'The map needs a title.').max(MAX_TITLE_LENGTH),
  /** The picture's file name inside the `maps/` folder. */
  image: z.string().regex(IMAGE_NAME_PATTERN, 'The image must be a .png, .jpg or .webp file name.'),
  /** The picture's size in pixels. */
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** The clickable areas. Map files saved before areas existed have none. */
  areas: z.array(areaSchema).default([]),
});

export type MapFile = z.infer<typeof mapSchema>;

export function isMapId(text: string): boolean {
  return ID_PATTERN.test(text);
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
