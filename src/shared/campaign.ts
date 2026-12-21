/**
 * The campaign file format.
 *
 * A campaign is one folder on the DM's computer. At its top sits `campaign.json`,
 * which this file describes. Later steps add map files beside it (see ARCHITECTURE.md).
 *
 * This is the single place the format is defined. The server uses it to check the
 * file it reads, and the browser app uses the same type for what it receives, so a
 * change here is caught by the type checker everywhere it matters.
 */
import { z } from 'zod';

/** The file name the server looks for at the top of a campaign folder. */
export const CAMPAIGN_FILE_NAME = 'campaign.json';

/** Bumped only when the file format changes in a way old files need converting for. */
export const CURRENT_FORMAT_VERSION = 1;

export const campaignSchema = z.object({
  /** Which version of this format the file was written in. */
  formatVersion: z.literal(CURRENT_FORMAT_VERSION),
  /** The campaign's name, shown at the top of the app. */
  name: z.string().trim().min(1, 'The campaign needs a name.').max(120),
  /** An optional one-line subtitle, such as the setting or the party's name. */
  tagline: z.string().trim().max(200).optional(),
});

export type Campaign = z.infer<typeof campaignSchema>;

/**
 * Checks raw JSON against the campaign format.
 * Returns the campaign, or a plain-English list of what is wrong with the file.
 */
export function parseCampaign(
  raw: unknown,
): { ok: true; campaign: Campaign } | { ok: false; problems: string[] } {
  const result = campaignSchema.safeParse(raw);
  if (result.success) {
    return { ok: true, campaign: result.data };
  }
  const problems = result.error.issues.map((issue) => {
    const where = issue.path.length > 0 ? issue.path.join('.') : 'file';
    return `${where}: ${issue.message}`;
  });
  return { ok: false, problems };
}
