/**
 * Import rules: which parts of the code may import from which other parts.
 *
 * `npm run check:deps` fails if any rule below is broken, and `npm run graph` draws
 * the current connections into docs/dependency-graph.md.
 *
 * The parts (see ARCHITECTURE.md):
 *   src/shared  formats and contracts used by both sides; uses nothing else of ours
 *   src/server  the local program on the DM's computer
 *   src/client  the browser app
 * The server and the browser app only meet through src/shared.
 */
module.exports = {
  forbidden: [
    {
      name: 'client-not-into-server',
      comment: 'The browser app must not import server code. Share it through src/shared.',
      severity: 'error',
      from: { path: '^src/client' },
      to: { path: '^src/server' },
    },
    {
      name: 'server-not-into-client',
      comment: 'The server must not import browser code. Share it through src/shared.',
      severity: 'error',
      from: { path: '^src/server' },
      to: { path: '^src/client' },
    },
    {
      name: 'shared-stands-alone',
      comment: 'src/shared is used by both sides, so it must not depend on either.',
      severity: 'error',
      from: { path: '^src/shared' },
      to: { path: '^src/(client|server)' },
    },
    {
      name: 'no-circular',
      comment: 'Files that import each other in a loop are hard to follow and to test.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      comment: 'A file nothing uses is probably left over. Delete it or use it.',
      severity: 'warn',
      from: {
        orphan: true,
        pathNot: ['\\.test\\.tsx?$', '\\.d\\.ts$', '(^|/)main\\.tsx?$', '\\.config\\.(js|ts|cjs)$'],
      },
      to: {},
    },
    {
      name: 'tests-stay-out-of-app',
      comment: 'App code must not import test files.',
      severity: 'error',
      from: { pathNot: '\\.test\\.tsx?$' },
      to: { path: '\\.test\\.tsx?$' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^(dist|coverage)/' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    reporterOptions: {
      mermaid: { minify: false },
    },
  },
};
