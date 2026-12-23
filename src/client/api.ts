/**
 * Talks to the local server. Every request the browser app makes goes through here,
 * so components never build URLs or read raw responses themselves.
 */
import { useEffect, useState } from 'react';
import { API_ROUTES, type ApiError, type CampaignResponse } from '../shared/api';

/** What a component sees while data is on its way. */
export type Loadable<T> =
  { status: 'loading' } | { status: 'loaded'; data: T } | { status: 'failed'; error: ApiError };

async function getJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url);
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

/** Loads the open campaign once, when the component first appears. */
export function useCampaign(): Loadable<CampaignResponse> {
  const [state, setState] = useState<Loadable<CampaignResponse>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    getJson<CampaignResponse>(API_ROUTES.campaign).then(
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
  }, []);

  return state;
}
