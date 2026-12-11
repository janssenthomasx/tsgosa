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
  ['original.ts', 'the original nested right binary stops before its RHS increment after a caught left throw'],
  ['double-snapshot.ts', 'the saved outer local and both inner operands retain order across normal and abrupt paths'],
  ['discarded.ts', 'a discarded outer addition also skips its inner prefix update on a left throw'],
  ['signed-zero.ts', 'the Number snapshot retains negative zero across nested arithmetic'],
  ['numeric-arithmetic.ts', 'already-proved inner subtraction and division propagate before the outer addition'],
  ['assignment-snapshot.ts', 'an inner same-local assignment does not replace the saved outer Number'],
  ['branch-skip.ts', 'an untaken branch stays quiet and a taken throwing branch skips the inner RHS'],
  ['finally-state.ts', 'a caught inner throw retains the earlier write and native finally sequence'],
  ['quiet-operands.ts', 'pure lexical left and inner numeric operands preserve the healthy result'],
  ['direct-control.ts', 'the unwrapped P37 caught binary retains its previous path'],
  ['left-nested-control.ts', 'left-nested addition remains outside the right-nested proof'],
  ['other-outer-operator-control.ts', 'another outer operator retains the previous lowering'],
  ['outer-call-control.ts', 'an effectful outer left call is not assumed pure'],
  ['outer-member-control.ts', 'an outer member read is not assumed to be a local scalar load'],
  ['deeper-control.ts', 'a deeper operand tree is outside the one-step proof'],
  ['let-no-catch-control.ts', 'mutable initialization and an unhandled context retain the previous path'],
  ['boundary/any-operand.ts', 'the old named any refusal remains unchanged', 'UNSUPPORTED_ANY_ESCAPE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-caught-nested-right-'));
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
