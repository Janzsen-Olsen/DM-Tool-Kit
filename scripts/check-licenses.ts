/**
 * Checks that every package we depend on uses a licence we are allowed to ship.
 *
 * Packages that end up inside the app (dependencies) must use a permissive licence.
 * Packages used only while building and testing (devDependencies) are never shipped,
 * so a few more licences are fine for them.
 *
 * Run with `npm run check:licenses`. To allow a new licence, add it to a list below
 * and note why in docs/decisions.md.
 */
import { execFileSync } from 'node:child_process';

/** Permissive licences: allowed everywhere. */
const SHIPPABLE = new Set([
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  '0BSD',
  'BlueOak-1.0.0',
]);

/** Allowed only in build and test tools, which are never shipped to users. */
const TOOLS_ONLY = new Set([...SHIPPABLE, 'MPL-2.0', 'CC-BY-4.0', 'Python-2.0']);

interface InstalledPackage {
  name: string;
  version: string;
  license?: string | { type?: string };
  dev?: boolean;
  location: string;
}

function licenceOf(pkg: InstalledPackage): string {
  if (typeof pkg.license === 'string') return pkg.license;
  return pkg.license?.type ?? 'UNKNOWN';
}

/** True if a licence expression such as "(MIT OR Apache-2.0)" offers an allowed choice. */
function isAllowed(expression: string, allowed: Set<string>): boolean {
  const choices = expression.replace(/[()]/g, '').split(/\s+OR\s+/);
  return choices.some((choice) => allowed.has(choice.trim()));
}

const installed: InstalledPackage[] = JSON.parse(
  execFileSync('npm', ['query', '*'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
);

const problems: string[] = [];
for (const pkg of installed) {
  if (pkg.location === '') continue; // This project itself.
  const licence = licenceOf(pkg);
  const allowed = pkg.dev ? TOOLS_ONLY : SHIPPABLE;
  if (!isAllowed(licence, allowed)) {
    const kind = pkg.dev ? 'build/test tool' : 'shipped package';
    problems.push(`${pkg.name}@${pkg.version} (${kind}): ${licence}`);
  }
}

if (problems.length > 0) {
  console.error('These packages use a licence that is not on the allowed list:');
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`All ${installed.length - 1} packages use allowed licences.`);
