/** The bar across the top of every screen. */
import { LogoMark } from './LogoMark';

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header__brand">
        <LogoMark />
        <span className="app-header__name">DM Tool Kit</span>
      </div>
    </header>
  );
}
