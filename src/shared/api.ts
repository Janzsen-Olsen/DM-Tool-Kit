/**
 * The contract between the local server and the browser app.
 *
 * Every address the server answers, and the shape of each answer, is listed here so
 * both sides agree. If a route changes, change it here first.
 */
import type { Campaign } from './campaign';
import type { Area, MapFile } from './map';

export const API_ROUTES = {
  /** Answers with the campaign from the open campaign folder. */
  campaign: '/api/campaign',
  /**
   * GET lists the campaign's maps. POST adds one: the picture is the request body and
   * its name is in the address, as in `/api/maps?title=World`.
   */
  maps: '/api/maps',
  /** Tile pictures live under here. Build a full address with `tileUrl`. */
  tiles: '/api/tiles',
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

/** The answer when listing maps. */
export interface MapListResponse {
  maps: MapFile[];
  /** One sentence for each map file that could not be read. */
  problems: string[];
}

/** What the app sends to rename a map. The answer is a `MapResponse`. */
export interface RenameMapRequest {
  title: string;
}

/** What the app sends to save an area. Its id is already in the address. */
export type SaveAreaRequest = Omit<Area, 'id'>;

/** The answer when opening one map, or after adding or changing one. */
export type MapResponse = MapFile;

/** The answer from any route when something went wrong. */
export interface ApiError {
  /** One sentence a DM can read and act on. */
  message: string;
  /** Extra detail, such as each problem found in a file. */
  problems?: string[];
}
