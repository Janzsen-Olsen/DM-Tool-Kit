/**
 * The whole browser app. For now it shows the open campaign; later steps add the map
 * viewer, the area editor and show mode here.
 */
import { useCampaign } from './api';
import { AppHeader } from './components/AppHeader';
import { CampaignOverview } from './components/CampaignOverview';
import { StatusPanel } from './components/StatusPanel';

export function App() {
  const campaign = useCampaign();

  return (
    <div className="app">
      <AppHeader />
      <main className="app__main">
        {campaign.status === 'loading' && <StatusPanel title="Opening campaign…" />}
        {campaign.status === 'failed' && (
          <StatusPanel
            tone="error"
            title="The campaign could not be opened"
            message={campaign.error.message}
            details={campaign.error.problems}
          />
        )}
        {campaign.status === 'loaded' && <CampaignOverview campaign={campaign.data} />}
      </main>
      <footer className="app__footer">Runs on this computer · No internet needed</footer>
    </div>
  );
}
