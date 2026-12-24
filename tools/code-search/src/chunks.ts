/**
 * Splits a file into overlapping chunks of lines.
 *
 * The model reads only a few hundred words at a time, so long files are cut into
 * pieces. Each piece starts with the file's path, which helps the model connect a
 * question such as "where is the server started?" to `src/server/main.ts`. Pieces
 * overlap so that code near a cut still appears whole in one of them.
 */

export interface Chunk {
  path: string;
  /** First line of the chunk, counted from 1. */
  startLine: number;
  /** Last line of the chunk, inclusive. */
  endLine: number;
  /** The text the model reads: the path, then the lines. */
  text: string;
}

export const LINES_PER_CHUNK = 30;
export const OVERLAP_LINES = 8;

export function splitIntoChunks(path: string, content: string): Chunk[] {
  const lines = content.split('\n');
  if (lines.at(-1) === '') lines.pop(); // A final newline is not a line of its own.
  if (lines.length === 0) {
    return [{ path, startLine: 1, endLine: 1, text: `File: ${path}` }];
  }

  const chunks: Chunk[] = [];
  const step = LINES_PER_CHUNK - OVERLAP_LINES;
  for (let start = 0; start < lines.length; start += step) {
    const end = Math.min(start + LINES_PER_CHUNK, lines.length);
    chunks.push({
      path,
      startLine: start + 1,
      endLine: end,
      text: `File: ${path}\n${lines.slice(start, end).join('\n')}`,
    });
    if (end === lines.length) break;
  }
  return chunks;
}
