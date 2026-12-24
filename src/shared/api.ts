/**
 * The contract between the local server and the browser app.
 *
 * Every address the server answers, and the shape of each answer, is listed here so
 * both sides agree. If a route changes, change it here first.
 */
import type { Campaign } from './campaign';
import type { Folder } from './folders';
import type { Area, MapFile } from './map';

export const API_ROUTES = {
  /** Answers with the campaign from the open campaign folder. */
  campaign: '/api/campaign',
  /**
   * GET lists the campaign's maps. POST adds one: the picture is the request body and
   * its name is in the address, as in `/api/maps?title=World`. To put it in a folder, add
   * that too, as in `&folder=<folder id>`.
   */
  maps: '/api/maps',
  /** POST adds an empty folder (see `AddFolderRequest`). Maps are listed with their folders. */
  folders: '/api/folders',
  /** Tile pictures live under here. Build a full address with `tileUrl`. */
  tiles: '/api/tiles',
  /**
   * The campaign's small pictures, which all pins and folders share. GET lists them. POST adds one:
   * the picture is the request body. Build the address of one with `pinImageUrl`.
   */
  pinImages: '/api/pin-images',
} as const;

/** The answer from `API_ROUTES.campaign` when the campaign loaded. */
export type CampaignResponse = Campaign;

/**
 * The address of one map. GET opens it, PATCH renames it (see `RenameMapRequest`) and
 * DELETE takes it out of the campaign.
 */
export function mapUrl(id: string): string {
  return `${API_ROUTES.maps}/${id}`;
}

/** The address of a map's place. PUT moves the map to another folder (see `MoveMapRequest`). */
export function mapPlaceUrl(id: string): string {
  return `${mapUrl(id)}/folder`;
}

/**
 * The address of one folder. PATCH renames it, moves it or changes its look (see `ChangeFolderRequest`). DELETE
 * removes it and moves what was in it up a level.
 */
export function folderUrl(id: string): string {
  return `${API_ROUTES.folders}/${id}`;
}

/**
 * The address of one area. PUT saves it, whether it is new or changed (see
 * `SaveAreaRequest`), and DELETE removes it. Both answer with the whole map.
 */
export function areaUrl(mapId: string, areaId: string): string {
  return `${mapUrl(mapId)}/areas/${areaId}`;
}

/** The address of one tile. The viewer passes `{z}`, `{y}` and `{x}` and fills them in. */
export function tileUrl(
  mapId: string,
  zoom: number | string,
  row: number | string,
  column: number | string,
): string {
  return `${API_ROUTES.tiles}/${mapId}/${zoom}/${row}/${column}.webp`;
}

/** The address of one pin picture. */
export function pinImageUrl(image: string): string {
  return `${API_ROUTES.pinImages}/${image}`;
}

/** The largest picture file a pin will take: 50 MB. It is shrunk when saved. */
export const MAX_PIN_IMAGE_BYTES = 50 * 1024 ** 2;

/** The answer when listing maps: all of them, and the folders they are sorted into. */
export interface MapListResponse {
  maps: MapFile[];
  folders: Folder[];
  /** Which folder each map is in: map id, then folder id. Read it with `folderOfMap`. */
  places: Record<string, string>;
  /** One sentence for each file that could not be read. */
  problems: string[];
}

/** What the app sends to rename a map. The answer is a `MapResponse`. */
export interface RenameMapRequest {
  title: string;
}

/** What the app sends to move a map. `null` is the top level, outside every folder. */
export interface MoveMapRequest {
  folder: string | null;
}

/** What the app sends to add a folder. The answer is the new `Folder`. */
export interface AddFolderRequest {
  name: string;
  /** The folder to put it in. */
  parent: string | null;
}

/** What the app sends to change a folder. Anything left out stays as it is. */
export type ChangeFolderRequest = Partial<Omit<Folder, 'id'>>;

/** What the app sends to save an area. Its id is already in the address. */
export type SaveAreaRequest = WithoutId<Area>;
/** Leaves each kind of area its own fields, which a plain `Omit` would not. */
type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;

/** The answer when listing pin pictures: their names, newest first. */
export interface PinImageListResponse {
  images: string[];
}

/** The answer after adding a pin picture: the name to save as the pin's `image`. */
export interface PinImageResponse {
  image: string;
}

/** The answer when opening one map, or after adding or changing one. */
export type MapResponse = MapFile;

/** The answer from any route when something went wrong. */
export interface ApiError {
  /** One sentence a DM can read and act on. */
  message: string;
  /** Extra detail, such as each problem found in a file. */
  problems?: string[];
}
