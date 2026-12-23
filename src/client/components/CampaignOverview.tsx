/** The campaign's home screen: its name and its maps. */
import type { Campaign } from '../../shared/campaign';
import { MapsPanel } from './MapsPanel';

export function CampaignOverview({ campaign }: { campaign: Campaign }) {
  return (
    <div className="campaign">
      <section className="campaign__hero">
        <p className="eyebrow">Campaign</p>
        <h1 className="campaign__name">{campaign.name}</h1>
        {campaign.tagline && <p className="campaign__tagline">{campaign.tagline}</p>}
      </section>

      <MapsPanel />
    </div>
  );
}
