/**
 * Starts the local server. Run with `npm start` (after `npm run build`) or as part of
 * `npm run dev`.
 *
 * Settings come from environment variables, each with a sensible default:
 * - CAMPAIGN_DIR: the campaign folder to open (default: the bundled sample campaign)
 * - PORT: the port to listen on (default: 4317)
 * - HOST: who may connect (default: 127.0.0.1, meaning this computer only)
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { buildApp } from './app';

const projectRoot = process.cwd();
const campaignDir = path.resolve(
  process.env.CAMPAIGN_DIR ?? path.join(projectRoot, 'sample-campaign'),
);
const port = Number(process.env.PORT ?? 4317);
const host = process.env.HOST ?? '127.0.0.1';

const builtClientDir = path.join(projectRoot, 'dist', 'client');
const clientDir = existsSync(builtClientDir) ? builtClientDir : undefined;

const app = buildApp({ campaignDir, clientDir, logRequests: true });

try {
  await app.listen({ port, host });
  app.log.info(`Campaign folder: ${campaignDir}`);
  if (clientDir) {
    app.log.info(`Open http://localhost:${port} in your browser.`);
  }
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
