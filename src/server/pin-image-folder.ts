/**
 * Keeps the DM's own pictures for pins and folders in the campaign folder. They share them.
 *
 *   pin-images/<name>.webp    shrunk by tile-maker.ts; the name comes from what is in it
 *
 * Adding the same picture twice gives the same file, so many pins can share one. That is
 * also why deleting a pin or folder leaves its picture: another may be using it.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { buffer } from 'node:stream/consumers';
import { isPinImageName } from '../shared/map';
import { inspectPicture, makePinPicture } from './tile-maker';

export const pinImagesDir = (campaignDir: string) => path.join(campaignDir, 'pin-images');

/** Lists the file names of the campaign's pin pictures, the newest first. */
export async function listPinImages(campaignDir: string): Promise<string[]> {
  if (!existsSync(pinImagesDir(campaignDir))) return [];
  const names = (await readdir(pinImagesDir(campaignDir))).filter(isPinImageName);
  const pictures = await Promise.all(
    names.map(async (name) => {
      const { mtimeMs } = await stat(path.join(pinImagesDir(campaignDir), name));
      return { name, addedAt: mtimeMs };
    }),
  );
  pictures.sort((a, b) => b.addedAt - a.addedAt);
  return pictures.map(({ name }) => name);
}

/** Saves a picture and returns its file name, or undefined if it is not one we can open. */
export async function addPinImage(
  campaignDir: string,
  upload: Readable,
): Promise<string | undefined> {
  const picture = await buffer(upload);
  if (!(await inspectPicture(picture))) return undefined;

  const pinPicture = await makePinPicture(picture).catch(() => undefined); // Damaged file.
  if (!pinPicture) return undefined;
  const fileName = `${createHash('sha256').update(pinPicture).digest('hex').slice(0, 16)}.webp`;
  await mkdir(pinImagesDir(campaignDir), { recursive: true });
  await writeFile(path.join(pinImagesDir(campaignDir), fileName), pinPicture);
  return fileName;
}
