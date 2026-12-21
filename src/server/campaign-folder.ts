/**
 * Reads a campaign folder from disk.
 *
 * This is the only file that knows where campaign files live and how they are read.
 * The rest of the server asks it for a campaign and gets back either the campaign or
 * a clear explanation of what went wrong.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { CAMPAIGN_FILE_NAME, parseCampaign, type Campaign } from '../shared/campaign';

export type LoadCampaignResult =
  { ok: true; campaign: Campaign } | { ok: false; message: string; problems?: string[] };

export async function loadCampaign(campaignDir: string): Promise<LoadCampaignResult> {
  const filePath = path.join(campaignDir, CAMPAIGN_FILE_NAME);

  let text: string;
  try {
    text = await readFile(filePath, 'utf8');
  } catch {
    return { ok: false, message: `No ${CAMPAIGN_FILE_NAME} was found in ${campaignDir}.` };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, message: `${CAMPAIGN_FILE_NAME} is not valid JSON.` };
  }

  const parsed = parseCampaign(raw);
  if (!parsed.ok) {
    return {
      ok: false,
      message: `${CAMPAIGN_FILE_NAME} has problems that need fixing.`,
      problems: parsed.problems,
    };
  }
  return { ok: true, campaign: parsed.campaign };
}
