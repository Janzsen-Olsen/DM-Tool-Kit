/**
 * Builds the local server: the small program that runs on the DM's computer, reads
 * the campaign folder and hands it to the browser app. It never talks to the internet.
 *
 * `buildApp` only describes the server; `main.ts` starts it. Keeping the two apart
 * lets the tests run the server in memory without opening a network port.
 */
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import { API_ROUTES, type ApiError, type CampaignResponse } from '../shared/api';
import { loadCampaign } from './campaign-folder';

export interface AppOptions {
  /** The campaign folder to read from. */
  campaignDir: string;
  /**
   * The built browser app to serve, if any. Left out during development, where Vite
   * serves the browser app itself.
   */
  clientDir?: string;
  /** Print a line for each request. Off in tests. */
  logRequests?: boolean;
}

export function buildApp(options: AppOptions): FastifyInstance {
  const app = Fastify({ logger: options.logRequests ?? false });

  app.get(API_ROUTES.campaign, async (_request, reply) => {
    const result = await loadCampaign(options.campaignDir);
    if (!result.ok) {
      const error: ApiError = { message: result.message, problems: result.problems };
      return reply.code(500).send(error);
    }
    const body: CampaignResponse = result.campaign;
    return body;
  });

  if (options.clientDir) {
    app.register(fastifyStatic, { root: options.clientDir });
  }

  return app;
}
