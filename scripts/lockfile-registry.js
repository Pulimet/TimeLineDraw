// Ensures package-lock.json only references the public npm registry.
// Usage: node scripts/lockfile-registry.js [--check] [path/to/package-lock.json]
import { readFileSync, writeFileSync } from 'node:fs';

const PUBLIC = 'https://registry.npmjs.org/';
const target = process.argv.slice(2).find((a) => !a.startsWith('--'));
const LOCKFILE = target ? new URL(target, `file://${process.cwd()}/`) : new URL('../package-lock.json', import.meta.url);
const check = process.argv.includes('--check');

// Artifactory/Nexus style npm proxies, e.g. https://host/artifactory/api/npm/<repo>/ or https://host/npm/
const PRIVATE_REGISTRY = /https?:\/\/(?!registry\.npmjs\.org)[^/"]+\/(?:(?:artifactory\/api\/npm|repository)\/[^/"]+|npm)\//g;

const original = readFileSync(LOCKFILE, 'utf8');
const normalized = original.replace(PRIVATE_REGISTRY, PUBLIC);

const offenders = [...normalized.matchAll(/"resolved": "([^"]+)"/g)]
  .map((m) => m[1])
  .filter((url) => !url.startsWith(PUBLIC));

if (check) {
  if (original !== normalized || offenders.length) {
    console.error('package-lock.json references a non-public registry. Run: npm run lockfile:fix');
    [...new Set([...(original.match(PRIVATE_REGISTRY) ?? []), ...offenders])]
      .slice(0, 10)
      .forEach((u) => console.error(`  ${u}`));
    process.exit(1);
  }
  console.log('package-lock.json uses the public npm registry.');
} else {
  if (offenders.length) {
    console.error('Unrecognized registry URLs remain; fix manually:');
    offenders.slice(0, 10).forEach((u) => console.error(`  ${u}`));
    process.exit(1);
  }
  if (original !== normalized) writeFileSync(LOCKFILE, normalized);
  console.log('package-lock.json normalized to the public npm registry.');
}
