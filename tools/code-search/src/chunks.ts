/**
 * Splits a file into overlapping chunks of lines.
 *
 * The model reads only a few hundred words at a time, so long files are cut into
 * pieces. Each piece starts with the file's path, which helps the model connect a
 * question such as "where is the server started?" to `src/server/main.ts`. Pieces
 * overlap so that code near a cut still appears whole in one of them.
 *
 * Each file also gets a short summary chunk: its path in plain words plus the comment
 * at its top, which says what the file is for. Without it, that purpose is diluted
 * by the imports and code around it.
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

/** Turns `src/server/campaign-folder.ts` into `src server campaign folder ts`. */
export function pathInWords(path: string): string {
  return path
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/**
 * The comment at the top of a file, which says what the file is for: a Markdown
 * title and first paragraph, `#` lines in YAML, or a `/** ... *\/` block or `//`
 * lines in code. Empty when the file has none.
 */
export function leadingComment(path: string, content: string): string {
  const text = content.trimStart();
  if (path.endsWith('.md')) {
    const [title = '', paragraph = ''] = text.split(/\n\s*\n/);
    return `${title.replace(/^#+\s*/, '')} ${paragraph}`.replace(/\s+/g, ' ').trim();
  }
  if (path.endsWith('.yml')) {
    return commentLines(text, '#');
  }
  const block = /^\/\*\*?([\s\S]*?)\*\//.exec(text);
  if (block?.[1] !== undefined) {
    return block[1]
      .split('\n')
      .map((line) => line.replace(/^\s*\*\s?/, '').trim())
      .filter(Boolean)
      .join(' ');
  }
  return commentLines(text, '//');
}

/** Joins the comment lines at the very top of a file, each starting with `marker`. */
function commentLines(text: string, marker: string): string {
  const comments: string[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith(marker)) break;
    comments.push(trimmed.slice(marker.length).trim());
  }
  return comments.filter(Boolean).join(' ');
}

export function splitIntoChunks(path: string, content: string): Chunk[] {
  return [summaryChunk(path, content), ...lineChunks(path, content)];
}

function summaryChunk(path: string, content: string): Chunk {
  const comment = leadingComment(path, content);
  const text = `File: ${path} (${pathInWords(path)})` + (comment ? `\n${comment}` : '');
  return { path, startLine: 1, endLine: 1, text };
}

function lineChunks(path: string, content: string): Chunk[] {
  const lines = content.split('\n');
  if (lines.at(-1) === '') lines.pop(); // A final newline is not a line of its own.
  if (lines.length === 0) return [];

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
