import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const translator = process.env.TSA_TRANSLATOR || fileURLToPath(new URL('../../translate.mjs', import.meta.url));
const sa = process.env.SA_BIN || 'sa';
const tsc = process.env.TSA_TSC;
const env = { ...process.env, TZ: 'UTC', LC_ALL: 'C' };
delete env.NODE_OPTIONS;
delete env.NODE_PATH;

assert.ok(tsc, 'set TSA_TSC to the official TypeScript package bin/tsc for the independent strict lane');

function run(lane, command, args, cwd, expectedStatus = 0) {
  const r = spawnSync(command, args, { cwd, env, timeout: 120_000, maxBuffer: 8 * 1024 * 1024 });
  assert.ifError(r.error);
  assert.equal(r.signal, null, lane + ' received a signal');
  assert.equal(r.status, expectedStatus, lane + '\n' + r.stdout.toString() + r.stderr.toString());
  return r;
}

for (const [file, purpose, outsideScope] of [
  ['original.ts', 'the measured throw keeps the first write and both untouched locals'],
  ['constant-source.ts', 'a closed const array source is held across the default call'],
  ['fresh-source.ts', 'a fresh short literal writes its zero before the next default throws'],
  ['string-target.ts', 'empty string stays present and later string bindings survive a throw'],
  ['boolean-target.ts', 'false stays present and later boolean bindings survive a throw'],
  ['finally-observer.ts', 'finally and the enclosing catch both observe the same partial assignment'],
  ['first-throw.ts', 'when the first default throws no assignment target changes'],
  ['repeated-target.ts', 'the successful earlier write survives a throw targeting the same local'],
  ['local-default-order.ts', 'later defaults observe earlier writes, with a skipped position and present values'],
  ['context-value.ts', 'a value-producing assignment still returns exactly its source array'],
  ['captured-control.ts', 'a captured assignment target retains its existing lowering'],
  ['opaque-source-control.ts', 'a parameter with an opaque caller is not treated as a closed literal source'],
  ['declaration-control.ts', 'destructuring declarations keep their prior behavior'],
  ['boundary/optional-elements.ts', 'the unrelated optional-array coercion keeps its named refusal', 'UNSUPPORTED_UNION_COERCE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-local-destructure-default-assignment-'));
    try {
      const src = path.join(here, file);
      const emptyTypes = path.join(cwd, 'types');
      mkdirSync(emptyTypes);
      await t.test('TypeScript --strict --noEmit', () => {
        const result = run('strict', process.execPath, [tsc, '--ignoreConfig', '--strict', '--noEmit',
          '--pretty', 'false', '--moduleDetection', 'force', '--target', 'esnext', '--skipLibCheck',
          '--typeRoots', emptyTypes, src], cwd);
        assert.equal(result.stdout.length + result.stderr.length, 0, 'no strict diagnostics');
      });
      let expected;
      await t.test('Node erase-only oracle', () => {
        expected = run('Node', process.execPath, ['--no-warnings', '--experimental-strip-types', src], cwd);
      });
      if (outsideScope) {
        await t.test('TSA CLI rejects the unchanged support boundary by name', () => {
          const lower = run('TSA scope', process.execPath, [translator, src], cwd, 3);
          assert.equal(lower.stdout.length, 0);
          assert.deepEqual(lower.stderr.toString().split(/\s+/).slice(0, 2), ['REJECT', outsideScope]);
        });
        return;
      }
      await t.test('TSA CLI, SA check, and the real native executable', () => {
        const ir = path.join(cwd, 'case.sa');
        const binary = path.join(cwd, process.platform === 'win32' ? 'case.exe' : 'case');
        run('TSA lower', process.execPath, [translator, src, ir], cwd);
        run('SA check', sa, ['check', ir], cwd);
        run('SA native build', sa, ['build-exe', ir, '--no-incremental', '-o', binary], cwd);
        const actual = run('native executable', binary, [], cwd);
        assert.ok(expected, 'no Node receipt to compare');
        assert.deepEqual(actual.stdout, expected.stdout, 'native stdout bytes must match Node');
        assert.deepEqual(actual.stderr, expected.stderr, 'native stderr bytes must match Node');
      });
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}
