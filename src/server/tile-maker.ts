/**
 * Cuts a map picture into small square tiles, and shrinks pictures for pins.
 *
 * A Wonderdraft map can be too big for a browser to draw smoothly in one piece. The
 * viewer instead loads only the tiles that are on screen, at the detail it needs.
 *
 * Tiles are written to `<folder>/<zoom>/<row>/<column>.webp`.
 */
import { mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { TILE_SIZE } from '../shared/map';

/** Fills the space around a map that is not square. Matches --color-bg in global.css. */
const BACKGROUND = '#121418';

/** The largest picture we will open: about 30,000 x 30,000 pixels. */
const MAX_PIXELS = 900_000_000;

/** The picture formats we accept, and the file ending each one is saved with. */
const FILE_ENDINGS: Record<string, string> = { png: 'png', jpeg: 'jpg', webp: 'webp' };

export interface PictureInfo {
  width: number;
  height: number;
  fileEnding: string;
}

/** Reads a picture's size and format (from a file's path or its contents), or returns undefined if it is not one we can open. */
export async function inspectPicture(picture: string | Buffer): Promise<PictureInfo | undefined> {
  try {
    const { format, autoOrient } = await sharp(picture, {
      limitInputPixels: MAX_PIXELS,
    }).metadata();
    const fileEnding = FILE_ENDINGS[format];
    return fileEnding ? { ...autoOrient, fileEnding } : undefined;
  } catch {
    return undefined;
  }
}

export async function makeTiles(picturePath: string, tilesDir: string): Promise<void> {
  // Work in a side folder and rename it at the end, so a tiles folder that exists is
  // always complete, even if the app was closed halfway through.
  const unfinishedDir = `${tilesDir}.unfinished`;
  await rm(unfinishedDir, { recursive: true, force: true });
  await mkdir(path.dirname(tilesDir), { recursive: true });
  try {
    await sharp(picturePath, { limitInputPixels: MAX_PIXELS })
      .autoOrient() // Phone photos can be stored sideways with a "turn me" note.
      .flatten({ background: BACKGROUND })
      .webp({ quality: 88, effort: 2 })
      .tile({
        size: TILE_SIZE,
        layout: 'google',
        background: BACKGROUND,
        skipBlanks: -1, // Keep plain tiles such as open sea; the viewer asks for them all.
      })
      .toFile(unfinishedDir);
    await rename(unfinishedDir, tilesDir);
  } catch (error) {
    await rm(unfinishedDir, { recursive: true, force: true });
    throw error;
  }
}

/** Pins are drawn small, so this stays sharp even on a high-resolution screen. */
const PIN_PICTURE_SIZE = 256;

/** Crops a picture to a small square around its middle. See-through parts stay so. */
export async function makePinPicture(picture: Buffer): Promise<Buffer> {
  return sharp(picture, { limitInputPixels: MAX_PIXELS })
    .autoOrient()
    .resize(PIN_PICTURE_SIZE, PIN_PICTURE_SIZE, { fit: 'cover' })
    .webp({ quality: 88 })
    .toBuffer();
}
