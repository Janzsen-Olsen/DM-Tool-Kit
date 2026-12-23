/** The browser app's starting point: it puts <App /> on the page. */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('index.html is missing its <div id="root">.');
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
