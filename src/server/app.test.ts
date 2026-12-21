import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { API_ROUTES } from '../shared/api';
import { buildApp } from './app';

describe(`GET ${API_ROUTES.campaign}`, () => {
  let campaignDir: string;

  beforeEach(async () => {
    campaignDir = await mkdtemp(path.join(tmpdir(), 'dm-tool-kit-test-'));
  });

  afterEach(async () => {
    await rm(campaignDir, { recursive: true, force: true });
  });

  async function request() {
    const app = buildApp({ campaignDir });
    const response = await app.inject({ method: 'GET', url: API_ROUTES.campaign });
    await app.close();
    return response;
  }

  it('answers with the campaign from the folder', async () => {
    await writeFile(
      path.join(campaignDir, 'campaign.json'),
      JSON.stringify({ formatVersion: 1, name: 'Test Campaign' }),
    );
    const response = await request();
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ formatVersion: 1, name: 'Test Campaign' });
  });

  it('explains when the folder has no campaign file', async () => {
    const response = await request();
    expect(response.statusCode).toBe(500);
    expect(response.json().message).toContain('No campaign.json was found');
  });

  it('explains when the campaign file is not valid JSON', async () => {
    await writeFile(path.join(campaignDir, 'campaign.json'), '{ not json');
    const response = await request();
    expect(response.statusCode).toBe(500);
    expect(response.json().message).toBe('campaign.json is not valid JSON.');
  });

  it('lists each problem when the campaign file breaks the format', async () => {
    await writeFile(
      path.join(campaignDir, 'campaign.json'),
      JSON.stringify({ formatVersion: 1, name: '' }),
    );
    const response = await request();
    expect(response.statusCode).toBe(500);
    expect(response.json().problems).toEqual(['name: The campaign needs a name.']);
  });
});

describe('the bundled sample campaign', () => {
  it('is a valid campaign', async () => {
    const app = buildApp({ campaignDir: path.resolve('sample-campaign') });
    const response = await app.inject({ method: 'GET', url: API_ROUTES.campaign });
    await app.close();
    expect(response.statusCode).toBe(200);
  });
});
