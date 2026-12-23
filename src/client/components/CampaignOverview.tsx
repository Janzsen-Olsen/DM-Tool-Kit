/** The campaign's home screen: its name, and the maps once they exist. */
import type { Campaign } from '../../shared/campaign';
import { LogoMark } from './LogoMark';

export function CampaignOverview({ campaign }: { campaign: Campaign }) {
  return (
    <div className="campaign">
      <section className="campaign__hero">
        <p className="eyebrow">Campaign</p>
        <h1 className="campaign__name">{campaign.name}</h1>
        {campaign.tagline && <p className="campaign__tagline">{campaign.tagline}</p>}
      </section>

      <section className="panel" aria-labelledby="maps-heading">
        <header className="panel__header">
          <h2 id="maps-heading" className="panel__title">
            Maps
          </h2>
          <span className="badge">0 maps</span>
        </header>
        <div className="empty-state">
          <div className="empty-state__icon">
            <LogoMark size={40} />
          </div>
          <p className="empty-state__title">No maps yet</p>
          <p className="empty-state__text">
            Importing world, region and city maps from Wonderdraft or Dungeondraft is the next step.
          </p>
        </div>
      </section>
    </div>
  );
}
