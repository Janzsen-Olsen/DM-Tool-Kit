/**
 * Saves the DM's own pictures for pins in the campaign folder.
 *
 *   pin-images/<name>.webp    shrunk by tile-maker.ts; the name comes from what is in it
 *
 * Adding the same picture twice gives the same file, so many pins can share one. That is
 * also why deleting a pin leaves its picture: another pin may be using it.
 */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { buffer } from 'node:stream/consumers';
import { inspectPicture, makePinPicture } from './tile-maker';

export const pinImagesDir = (campaignDir: string) => path.join(campaignDir, 'pin-images');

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
