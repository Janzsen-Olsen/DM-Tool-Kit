/**
 * Talks to the local server. Every request the browser app makes goes through here,
 * so components never build URLs or read raw responses themselves.
 */
import { useEffect, useState } from 'react';
import {
  API_ROUTES,
  areaUrl,
  mapUrl,
  type ApiError,
  type CampaignResponse,
  type MapListResponse,
  type MapResponse,
  type PinImageListResponse,
  type PinImageResponse,
  type RenameMapRequest,
  type SaveAreaRequest,
} from '../shared/api';
import type { Area } from '../shared/map';

/** What a component sees while data is on its way. */
export type Loadable<T> =
  { status: 'loading' } | { status: 'loaded'; data: T } | { status: 'failed'; error: ApiError };

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw {
      message: 'Could not reach the DM Tool Kit server. Is it still running?',
    } satisfies ApiError;
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = body as ApiError | null;
    throw error?.message
      ? error
      : ({ message: `The server answered ${response.status}.` } satisfies ApiError);
  }
  return body as T;
}

/**
 * Loads an address when the component first appears, and again each time `version`
 * changes. The old data stays on screen until the new data arrives.
 */
function useLoaded<T>(url: string, version = 0): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    requestJson<T>(url).then(
      (data) => {
        if (!cancelled) setState({ status: 'loaded', data });
      },
      (error: ApiError) => {
        if (!cancelled) setState({ status: 'failed', error });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [url, version]);

  return state;
}

export function useCampaign(): Loadable<CampaignResponse> {
  return useLoaded(API_ROUTES.campaign);
}

/** The campaign's maps. Call `reload` after changing one. */
export function useMaps(): { list: Loadable<MapListResponse>; reload: () => void } {
  const [version, setVersion] = useState(0);
  return {
    list: useLoaded(API_ROUTES.maps, version),
    reload: () => setVersion((current) => current + 1),
  };
}

/** The pictures any pin can use. */
export function usePinImages(): Loadable<PinImageListResponse> {
  return useLoaded(API_ROUTES.pinImages);
}

export function useMap(id: string): Loadable<MapResponse> {
  return useLoaded(mapUrl(id));
}

/** Adds a picture to the campaign. If it fails, the promise rejects with an ApiError. */
export function addMap(title: string, picture: File): Promise<MapResponse> {
  return requestJson(`${API_ROUTES.maps}?${new URLSearchParams({ title })}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: picture,
  });
}

/** Changes a map's title. If it fails, the promise rejects with an ApiError. */
export function renameMap(id: string, title: string): Promise<MapResponse> {
  const body: RenameMapRequest = { title };
  return requestJson(mapUrl(id), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Takes a map out of the campaign. If it fails, the promise rejects with an ApiError. */
export async function deleteMap(id: string): Promise<void> {
  await requestJson(mapUrl(id), { method: 'DELETE' });
}

/** Saves a new or changed area. If it fails, the promise rejects with an ApiError. */
export function saveArea(mapId: string, { id, ...area }: Area): Promise<MapResponse> {
  const body: SaveAreaRequest = area;
  return requestJson(areaUrl(mapId, id), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Removes an area from its map. If it fails, the promise rejects with an ApiError. */
export function deleteArea(mapId: string, areaId: string): Promise<MapResponse> {
  return requestJson(areaUrl(mapId, areaId), { method: 'DELETE' });
}

/**
 * Adds a picture for pins and gives back its name, to save as a pin's `image`. If it
 * fails, the promise rejects with an ApiError.
 */
export async function addPinImage(picture: File): Promise<string> {
  const answer = await requestJson<PinImageResponse>(API_ROUTES.pinImages, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: picture,
  });
  return answer.image;
}
