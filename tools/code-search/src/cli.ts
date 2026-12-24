/**
 * Searches the code and docs by meaning.
 *
 *   npm run search -- "where is the campaign file read?"
 *
 * Prints the five closest files with the lines that matched best. The index is
 * updated first, so results always reflect the files as they are now.
 */
import { openUpToDateIndex } from './setup';
import { searchIndex } from './search-index';

const RESULT_COUNT = 5;

const question = process.argv.slice(2).join(' ').trim();
if (!question) {
  console.error('Ask a question, for example: npm run search -- "where is the server started?"');
  process.exit(1);
}

const { index, embedder } = await openUpToDateIndex();
const [queryVector = []] = await embedder.embed([question]);

for (const match of searchIndex(index, queryVector, RESULT_COUNT)) {
  const lines = `lines ${match.startLine}-${match.endLine}`;
  console.log(`${match.score.toFixed(2)}  ${match.path}  (${lines})`);
}
