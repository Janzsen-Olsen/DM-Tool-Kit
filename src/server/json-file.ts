/** Saves the campaign's JSON files safely. Used for every file that is changed in place. */
import { rename, writeFile } from 'node:fs/promises';

/**
 * Writes to a side file and swaps it in, so closing the app halfway through a save
 * cannot damage a file that was fine before.
 */
export async function saveJsonFile(filePath: string, contents: unknown): Promise<void> {
  const unfinishedPath = `${filePath}.unfinished`;
  await writeFile(unfinishedPath, `${JSON.stringify(contents, null, 2)}\n`);
  await rename(unfinishedPath, filePath);
}

/**
 * Makes a queue. Work given to it waits its turn, so two changes made to a file at nearly
 * the same moment are both kept.
 */
export function createQueue(): <T>(work: () => Promise<T>) => Promise<T> {
  let latest: Promise<unknown> = Promise.resolve();
  return (work) => {
    const result = latest.then(work);
    latest = result.catch(() => undefined); // One failed save must not block the next.
    return result;
  };
}
