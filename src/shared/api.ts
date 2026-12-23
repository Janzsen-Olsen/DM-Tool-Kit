/**
 * The contract between the local server and the browser app.
 *
 * Every address the server answers, and the shape of each answer, is listed here so
 * both sides agree. If a route changes, change it here first.
 */
import type { Campaign } from './campaign';

export const API_ROUTES = {
  /** Answers with the campaign from the open campaign folder. */
  campaign: '/api/campaign',
} as const;

/** The answer from `API_ROUTES.campaign` when the campaign loaded. */
export type CampaignResponse = Campaign;

/** The answer from any route when something went wrong. */
export interface ApiError {
  /** One sentence a DM can read and act on. */
  message: string;
  /** Extra detail, such as each problem found in a file. */
  problems?: string[];
}
