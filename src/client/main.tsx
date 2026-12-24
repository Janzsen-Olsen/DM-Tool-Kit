/** The browser app's starting point: it puts <App /> on the page. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
// Later files may adjust earlier ones, so the order matters.
import './styles/global.css';
import './styles/shared.css';
import './styles/home.css';
import './styles/library.css';
import './styles/open-map.css';
import './styles/areas.css';
import './styles/tool-cards.css';
import './styles/pickers.css';
import './styles/show-mode.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('index.html is missing its <div id="root">.');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
