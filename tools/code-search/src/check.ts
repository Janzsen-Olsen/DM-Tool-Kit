/**
 * Checks that the search works, for the automatic checks.
 *
 * 1. Every file that should be indexed is in the index.
 * 2. Each test question in questions.json finds its expected file in the top five.
 *
 * When a search misses in real use, add that question here with the right answer.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchIndex } from './search-index';
import { openUpToDateIndex } from './setup';

interface TestQuestion {
  question: string;
  /** The file that must appear. When two files are equally right, list both. */
  expect: string[];
}

const TOP = 5;

const questionsFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'questions.json');
const questions = JSON.parse(readFileSync(questionsFile, 'utf8')) as TestQuestion[];

const { index, embedder, files } = await openUpToDateIndex();
const problems: string[] = [];

const indexedPaths = new Set(index.chunks.map((chunk) => chunk.path));
for (const file of files) {
  if (!indexedPaths.has(file)) problems.push(`Missing from the index: ${file}`);
}

const queryVectors = await embedder.embed(questions.map((q) => q.question));
questions.forEach((test, i) => {
  const found = searchIndex(index, queryVectors[i] ?? [], TOP).map((match) => match.path);
  const passed = test.expect.some((expected) => found.includes(expected));
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${test.question}`);
  if (!passed) {
    problems.push(
      `"${test.question}" should find ${test.expect.join(' or ')}, but the top ${TOP} were:\n` +
        found.map((p) => `      ${p}`).join('\n'),
    );
  }
});

for (const question of questions) {
  for (const expected of question.expect) {
    if (!files.includes(expected)) {
      problems.push(`questions.json expects ${expected}, which is not an indexed file.`);
    }
  }
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`\nAll ${questions.length} questions passed; all ${files.length} files are indexed.`);
