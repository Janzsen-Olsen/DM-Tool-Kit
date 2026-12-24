/**
 * The steps both commands share: find the repository, load the model, and bring the
 * index up to date with the files as they are right now.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLocalEmbedder, type Embedder } from './embedder';
import { listIndexedFiles } from './files';
import { loadIndex, saveIndex, updateIndex, type SearchIndex } from './search-index';

const toolDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const repoRoot = path.resolve(toolDir, '..', '..');
const cacheDir = path.join(toolDir, '.cache');
const indexFile = path.join(cacheDir, 'index.json');

export async function openUpToDateIndex(): Promise<{
  index: SearchIndex;
  embedder: Embedder;
  files: string[];
}> {
  const embedder = await createLocalEmbedder(path.join(cacheDir, 'models'));
  const files = listIndexedFiles(repoRoot);
  const contents = files.map((file) => ({
    path: file,
    content: readFileSync(path.join(repoRoot, file), 'utf8'),
  }));

  const { index, embeddedCount } = await updateIndex(contents, embedder, loadIndex(indexFile));
  saveIndex(indexFile, index);
  if (embeddedCount > 0) {
    console.error(`Index updated: ${embeddedCount} new or changed chunks.`);
  }
  return { index, embedder, files };
}
