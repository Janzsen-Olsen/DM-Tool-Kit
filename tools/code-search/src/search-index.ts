/**
 * Builds, updates, saves and searches the index.
 *
 * The index is one JSON file holding every chunk and its vector. Updating it only
 * sends new or changed chunks to the model, so after the first build it takes
 * seconds. It lives in tools/code-search/.cache/ and is never committed.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { splitIntoChunks, type Chunk } from './chunks';
import type { Embedder } from './embedder';

export interface IndexedChunk extends Chunk {
  /** A fingerprint of the text, so unchanged chunks keep their vector. */
  hash: string;
  vector: number[];
}

export interface SearchIndex {
  modelId: string;
  chunks: IndexedChunk[];
}

export interface FileMatch {
  path: string;
  /** How close the best chunk is to the question, from -1 to 1. Higher is closer. */
  score: number;
  /** Where the best-matching chunk sits in the file. */
  startLine: number;
  endLine: number;
}

function fingerprint(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * Brings an index up to date with the given files. Chunks whose text has not changed
 * reuse their saved vector; only new text goes to the model.
 */
export async function updateIndex(
  files: { path: string; content: string }[],
  embedder: Embedder,
  previous: SearchIndex | undefined,
): Promise<{ index: SearchIndex; embeddedCount: number }> {
  const known = new Map<string, number[]>();
  if (previous && previous.modelId === embedder.modelId) {
    for (const chunk of previous.chunks) known.set(chunk.hash, chunk.vector);
  }

  const chunks = files.flatMap((file) =>
    splitIntoChunks(file.path, file.content).map((chunk) => ({
      ...chunk,
      hash: fingerprint(chunk.text),
    })),
  );

  const missing = chunks.filter((chunk) => !known.has(chunk.hash));
  const uniqueMissing = [...new Map(missing.map((chunk) => [chunk.hash, chunk])).values()];
  const vectors = await embedder.embed(uniqueMissing.map((chunk) => chunk.text));
  uniqueMissing.forEach((chunk, i) => known.set(chunk.hash, vectors[i] ?? []));

  return {
    index: {
      modelId: embedder.modelId,
      chunks: chunks.map((chunk) => ({ ...chunk, vector: known.get(chunk.hash) ?? [] })),
    },
    embeddedCount: uniqueMissing.length,
  };
}

/** Both vectors have length 1, so their dot product is how alike they are. */
function similarity(a: number[], b: number[]): number {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += (a[i] ?? 0) * (b[i] ?? 0);
  return total;
}

/** Ranks files by their best-matching chunk and returns the top ones. */
export function searchIndex(index: SearchIndex, queryVector: number[], limit: number): FileMatch[] {
  const bestPerFile = new Map<string, FileMatch>();
  for (const chunk of index.chunks) {
    const score = similarity(queryVector, chunk.vector);
    const current = bestPerFile.get(chunk.path);
    if (!current || score > current.score) {
      bestPerFile.set(chunk.path, {
        path: chunk.path,
        score,
        startLine: chunk.startLine,
        endLine: chunk.endLine,
      });
    }
  }
  return [...bestPerFile.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

export function loadIndex(filePath: string): SearchIndex | undefined {
  if (!existsSync(filePath)) return undefined;
  try {
    return JSON.parse(readFileSync(filePath, 'utf8')) as SearchIndex;
  } catch {
    return undefined; // A damaged index is simply rebuilt.
  }
}

export function saveIndex(filePath: string, index: SearchIndex): void {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(index));
}
