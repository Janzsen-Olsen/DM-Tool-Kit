/**
 * Draws which file uses which into docs/dependency-graph.md, as a Mermaid diagram
 * that GitHub shows as a picture.
 *
 * Run with `npm run graph`. The automatic checks fail if the saved drawing is out of
 * date, so it always matches the code.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const OUTPUT_FILE = 'docs/dependency-graph.md';

const mermaid = execFileSync(
  'npx',
  [
    'depcruise',
    'src',
    '--include-only',
    '^src',
    '--exclude',
    '\\.test\\.',
    '--output-type',
    'mermaid',
  ],
  { encoding: 'utf8' },
);

const page = `# Dependency graph

Which file uses which, drawn from the code by dependency-cruiser. An arrow means
"imports". Do not edit by hand: run \`npm run graph\` after changing imports.

The rules these connections must follow are in \`.dependency-cruiser.cjs\`.

\`\`\`mermaid
${mermaid.trim()}
\`\`\`
`;

writeFileSync(OUTPUT_FILE, page);
console.log(`Wrote ${OUTPUT_FILE}`);
