/**
 * Builds the local server: the small program that runs on the DM's computer, reads
 * the campaign folder and hands it to the browser app. It never talks to the internet.
 *
 * `buildApp` only describes the server; `main.ts` starts it. Keeping the two apart
 * lets the tests run the server in memory without opening a network port.
 */
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Readable } from 'node:stream';
import {
  API_ROUTES,
  areaUrl,
  mapUrl,
  MAX_PIN_IMAGE_BYTES,
  type ApiError,
  type CampaignResponse,
  type MapResponse,
  type PinImageListResponse,
  type PinImageResponse,
  type RenameMapRequest,
  type SaveAreaRequest,
} from '../shared/api';
import { areaSchema, MAX_TITLE_LENGTH } from '../shared/map';
import { loadCampaign } from './campaign-folder';
import {
  addMap,
  deleteArea,
  deleteMap,
  listMaps,
  openMap,
  renameMap,
  saveArea,
  tilesDir,
} from './map-folder';
import { addPinImage, listPinImages, pinImagesDir } from './pin-image-folder';

/** The largest map picture the app will take: 1 GB. */
const MAX_UPLOAD_BYTES = 1024 ** 3;

/** A title must have at least one character that is not a space. */
const TITLE_RULE = { type: 'string', pattern: '\\S', maxLength: MAX_TITLE_LENGTH };

const MAP_NOT_FOUND: ApiError = { message: 'That map is not in this campaign.' };

const NOT_A_PICTURE: ApiError = {
  message: 'That file could not be opened as a picture. Use a PNG, JPG or WebP image.',
};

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

  app.get(API_ROUTES.maps, () => listMaps(options.campaignDir));

  app.get<{ Params: { id: string } }>(mapUrl(':id'), async (request, reply) => {
    const map = await openMap(options.campaignDir, request.params.id);
    if (!map) return reply.code(404).send(MAP_NOT_FOUND);
    const body: MapResponse = map;
    return body;
  });

  app.patch<{ Params: { id: string }; Body: RenameMapRequest }>(
    mapUrl(':id'),
    {
      schema: {
        body: { type: 'object', required: ['title'], properties: { title: TITLE_RULE } },
      },
    },
    async (request, reply) => {
      const map = await renameMap(options.campaignDir, request.params.id, request.body.title);
      if (!map) return reply.code(404).send(MAP_NOT_FOUND);
      const body: MapResponse = map;
      return body;
    },
  );

  app.delete<{ Params: { id: string } }>(mapUrl(':id'), async (request, reply) => {
    const wasDeleted = await deleteMap(options.campaignDir, request.params.id);
    if (!wasDeleted) return reply.code(404).send(MAP_NOT_FOUND);
    return reply.code(204).send();
  });

  app.put<{ Params: { id: string; areaId: string }; Body: SaveAreaRequest }>(
    areaUrl(':id', ':areaId'),
    async (request, reply) => {
      const area = areaSchema.safeParse({ ...request.body, id: request.params.areaId });
      if (!area.success) {
        const error: ApiError = {
          message: 'That area could not be saved.',
          problems: area.error.issues.map((issue) => issue.message),
        };
        return reply.code(400).send(error);
      }
      const map = await saveArea(options.campaignDir, request.params.id, area.data);
      if (!map) return reply.code(404).send(MAP_NOT_FOUND);
      const body: MapResponse = map;
      return body;
    },
  );

  app.delete<{ Params: { id: string; areaId: string } }>(
    areaUrl(':id', ':areaId'),
    async (request, reply) => {
      const { id, areaId } = request.params;
      const map = await deleteArea(options.campaignDir, id, areaId);
      if (!map) return reply.code(404).send(MAP_NOT_FOUND);
      const body: MapResponse = map;
      return body;
    },
  );

  // Hand uploads over as a stream, so a huge map is never held in memory whole.
  app.addContentTypeParser('application/octet-stream', (_request, payload, done) => {
    done(null, payload);
  });

  app.post<{ Querystring: { title: string }; Body: Readable }>(
    API_ROUTES.maps,
    {
      bodyLimit: MAX_UPLOAD_BYTES,
      schema: {
        querystring: {
          type: 'object',
          required: ['title'],
          properties: { title: TITLE_RULE },
        },
      },
    },
    async (request, reply) => {
      const map = await addMap(options.campaignDir, request.query.title, request.body);
      if (!map) return reply.code(400).send(NOT_A_PICTURE);
      const body: MapResponse = map;
      return reply.code(201).send(body);
    },
  );

  app.get(API_ROUTES.pinImages, async () => {
    const body: PinImageListResponse = { images: await listPinImages(options.campaignDir) };
    return body;
  });

  app.post<{ Body: Readable }>(
    API_ROUTES.pinImages,
    { bodyLimit: MAX_PIN_IMAGE_BYTES },
    async (request, reply) => {
      const image = await addPinImage(options.campaignDir, request.body);
      if (!image) return reply.code(400).send(NOT_A_PICTURE);
      const body: PinImageResponse = { image };
      return reply.code(201).send(body);
    },
  );

  app.register(fastifyStatic, {
    root: pinImagesDir(options.campaignDir),
    prefix: `${API_ROUTES.pinImages}/`,
    decorateReply: false,
    suppressWarning: true, // The folder does not exist until the first picture is added.
  });

  app.register(fastifyStatic, {
    root: tilesDir(options.campaignDir),
    prefix: `${API_ROUTES.tiles}/`,
    decorateReply: false,
    suppressWarning: true, // The folder does not exist until the first map is added.
  });

  if (options.clientDir) {
    app.register(fastifyStatic, { root: options.clientDir });
  }

  return app;
}
