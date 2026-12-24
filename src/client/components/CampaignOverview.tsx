/** The campaign's home screen: its name and its maps. */
import type { Campaign } from '../../shared/campaign';
import { MapsPanel } from './MapsPanel';

interface CampaignOverviewProps {
  campaign: Campaign;
  /** The id of the folder to show. `null` is the top level. */
  openFolderId: string | null;
}

export function CampaignOverview({ campaign, openFolderId }: CampaignOverviewProps) {
  return (
    <div className="campaign">
      <section className="campaign__hero">
        <p className="eyebrow">Campaign</p>
        <h1 className="campaign__name">{campaign.name}</h1>
        {campaign.tagline && <p className="campaign__tagline">{campaign.tagline}</p>}
      </section>

      <MapsPanel openFolderId={openFolderId} />
    </div>
  );
}
