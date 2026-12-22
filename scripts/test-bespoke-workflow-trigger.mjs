import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const text = fs.readFileSync(path.join(root, '.github/workflows/spoke-signals.yml'), 'utf8');
const lines = text.split('\n').filter(line => !/^\s*#/.test(line));
const block = name => {
  const start = lines.findIndex(line => line === `${name}:`);
  assert.notEqual(start, -1, `${name}: block is present`);
  const end = lines.findIndex((line, i) => i > start && /^\S/.test(line));
  return lines.slice(start + 1, end === -1 ? undefined : end);
};

test('Spoke Signals starts only from workflow_dispatch, never from an issue', () => {
  const triggers = block('on').filter(line => /^ {2}\S/.test(line)).map(line => line.trim().replace(/:.*$/, ''));
  assert.deepEqual(triggers, ['workflow_dispatch']);
});

test('Spoke Signals keeps no issue permission, issue context or issue step', () => {
  assert.equal(block('permissions').some(line => /^\s*issues\s*:/.test(line)), false);
  assert.deepEqual(block('permissions').map(line => line.trim()).filter(Boolean), ['contents: write', 'pull-requests: write']);
  assert.doesNotMatch(lines.join('\n'), /github\.event\.issue|context\.payload\.issue|issues\.create|github\.event_name\s*==\s*'issues'/);
});

test('no expression is written inside a github-script body or a run body', () => {
  let indent = -1;
  for (const line of lines) {
    const here = line.search(/\S/);
    if (indent >= 0 && line.trim() && here <= indent) indent = -1;
    if (indent >= 0) assert.doesNotMatch(line, /\$\{\{/, `expression in a script body: ${line.trim()}`);
    else if (/^\s*(script|run)\s*:\s*\|/.test(line)) indent = here;
  }
});
