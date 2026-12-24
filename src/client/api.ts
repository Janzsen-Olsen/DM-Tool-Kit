/**
 * Talks to the local server. Every request the browser app makes goes through here,
 * so components never build URLs or read raw responses themselves.
 */
import { useEffect, useState } from 'react';
import {
  API_ROUTES,
  mapUrl,
  type ApiError,
  type CampaignResponse,
  type MapListResponse,
  type MapResponse,
} from '../shared/api';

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

/** Loads an address once, when the component first appears. */
function useLoaded<T>(url: string): Loadable<T> {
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
  }, [url]);

  return state;
}

export function useCampaign(): Loadable<CampaignResponse> {
  return useLoaded(API_ROUTES.campaign);
}

export function useMaps(): Loadable<MapListResponse> {
  return useLoaded(API_ROUTES.maps);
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
