import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const roots = ['src', 'panel', 'scripts', 'service', 'ui', 'package.json'];
const cjk = /[\u4e00-\u9fff]/;

const files = (entry: string): string[] => {
  const full = path.join(root, entry);
  if (statSync(full).isFile()) return [full];
  return readdirSync(full).flatMap((name) => files(path.join(entry, name)));
};

test('extension code and built bundles contain no Chinese text', () => {
  const offenders = roots
    .flatMap(files)
    .filter((file) => cjk.test(readFileSync(file, 'utf8')))
    .map((file) => path.relative(root, file));
  assert.deepEqual(offenders, [], `Translate these files after merging upstream: ${offenders.join(', ')}`);
});
