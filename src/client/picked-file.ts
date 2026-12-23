/** What the app works out from the name of a file the DM picked. */

/** Wonderdraft's own save file: drawing instructions, not a picture. See decision 11. */
const WONDERDRAFT_PROJECT_ENDING = '.wonderdraft_map';

/**
 * Which files the "Add map" window offers. Wonderdraft project files are offered even
 * though they cannot be added; hiding them would leave the DM wondering why.
 */
export const OFFERED_FILES = `image/png,image/jpeg,image/webp,${WONDERDRAFT_PROJECT_ENDING}`;

/** If this kind of file can never be added, says why and what to do instead. */
export function whyNotAPicture(fileName: string): string | undefined {
  if (!fileName.toLowerCase().endsWith(WONDERDRAFT_PROJECT_ENDING)) return undefined;
  return (
    'That is a Wonderdraft project file, which has no finished picture inside. ' +
    'Open it in Wonderdraft, press Ctrl+E (or click Export), save it as a PNG, ' +
    'then add that PNG here.'
  );
}

/** Turns "Shattered_Coast.png" into "Shattered Coast". */
export function titleFromFileName(fileName: string): string {
  const title = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/_+/g, ' ')
    .trim();
  return title.slice(0, 120) || 'Untitled map';
}
