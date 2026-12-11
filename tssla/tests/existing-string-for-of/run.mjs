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
  ['original.ts', 'the measured Unicode loop updates an existing local by scalar, not by UTF-8 byte'],
  ['same-target-as-source.ts', 'the same source and target keep the original text snapshot after writes'],
  ['break-and-empty.ts', 'continue and break see complete scalars; empty text leaves the target untouched'],
  ['receiver-once.ts', 'the source expression runs once and rebinding its input does not change the iteration'],
  ['labelled-control.ts', 'a nested lexical loop can continue or break the existing-target outer loop'],
  ['body-throw.ts', 'a body throw leaves the current complete scalar stored on the existing target'],
  ['body-shadow.ts', 'a lexical shadow in the body cannot stand in for the existing target slot'],
  ['bounded-repetition.ts', 'a 32768-scalar loop leaves the final complete value in the target'],
  ['ascii-capture-control.ts', 'captured targets retain their existing lowering and ASCII output'],
  ['top-level-control.ts', 'module-cell targets retain their existing lowering and ASCII output'],
  ['nested-legacy-control.ts', 'an existing target under another loop retains the prior path'],
  ['parameter-control.ts', 'a defaulted parameter target is not admitted by the local proof'],
  ['var-control.ts', 'var declarations keep their existing loop path'],
  ['boundary/member-target.ts', 'a property target still has the original named refusal', 'UNSUPPORTED_FOR_OF_TARGET'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-existing-string-for-of-'));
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
