/**
 * The whole browser app: the campaign's home screen, or one map when one is open.
 * A later step adds show mode.
 */
import { useCampaign } from './api';
import { AppHeader } from './components/AppHeader';
import { CampaignOverview } from './components/CampaignOverview';
import { MapScreen } from './components/MapScreen';
import { StatusPanel } from './components/StatusPanel';
import { useMapTrail, useOpenFolder } from './navigation';

export function App() {
  const campaign = useCampaign();
  const trail = useMapTrail();
  const openFolderId = useOpenFolder();
  const openMapId = trail.at(-1);

  if (openMapId) {
    return <MapScreen key={openMapId} mapId={openMapId} above={trail.slice(0, -1)} />;
  }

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
        {campaign.status === 'loaded' && (
          <CampaignOverview campaign={campaign.data} openFolderId={openFolderId} />
        )}
      </main>
      <footer className="app__footer">Runs on this computer · No internet needed</footer>
    </div>
  );
}
