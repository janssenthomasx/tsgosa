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
  ['left-nested-throw.ts', 'a caught call at the start of the left inner shift skips its postfix update'],
  ['same-local-postwrite.ts', 'normal addition reads the same local after the inner write; a left throw skips the write'],
  ['inner-right-call.ts', 'a left throw skips all inner right arguments; a right throw retains its earlier argument update'],
  ['arithmetic-order.ts', 'a left inner division completes before loading the outer right Number'],
  ['signed-zero-left.ts', 'left-nested Number arithmetic preserves negative zero on its normal path'],
  ['discarded.ts', 'a discarded outer addition stops before an inner prefix update after the throw'],
  ['untaken-branch.ts', 'an untaken source branch does not call the left operand, while a taken throw skips its update'],
  ['finally-left.ts', 'a caught left throw preserves earlier writes and existing catch/finally sequencing'],
  ['outer-right-call-control.ts', 'an outer right call still has its existing ordinary evaluation path'],
  ['other-outer-operator-control.ts', 'another outer operator does not enter the addition profile'],
  ['mutable-initializer-control.ts', 'a mutable declaration remains on its existing lowering path'],
  ['no-handler-control.ts', 'a finally-only context remains on its existing lowering path'],
  ['p38-original.ts', 'the existing right-inner caught addition remains exact'],
  ['boundary/any-outer-boundary.ts', 'the existing named any refusal remains unchanged', 'UNSUPPORTED_ANY_ESCAPE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-caught-nested-left-'));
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
