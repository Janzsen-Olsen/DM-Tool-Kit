/**
 * Decides which files of the repository go into the search index.
 *
 * Only files Git tracks are indexed, so build output and installed packages are left
 * out automatically. Generated files and lock files are skipped because they would
 * crowd out the real answers.
 */
import { execFileSync } from 'node:child_process';

const INDEXED_EXTENSIONS = ['.ts', '.tsx', '.js', '.cjs', '.css', '.md', '.json', '.html', '.yml'];

const SKIPPED_FILES = [
  /(^|\/)package-lock\.json$/,
  /^docs\/dependency-graph\.md$/, // Drawn from the code; the code itself is indexed.
  /^tools\/code-search\/src\/questions\.json$/, // The test questions would answer themselves.
];

export function shouldIndex(path: string): boolean {
  if (!INDEXED_EXTENSIONS.some((extension) => path.endsWith(extension))) return false;
  return !SKIPPED_FILES.some((pattern) => pattern.test(path));
}

/** Lists the files to index, as paths relative to the repository root. */
export function listIndexedFiles(repoRoot: string): string[] {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  return output
    .split('\n')
    .filter((path) => path.length > 0 && shouldIndex(path))
    .sort();
}
