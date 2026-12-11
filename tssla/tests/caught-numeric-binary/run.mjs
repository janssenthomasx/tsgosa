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
  ['original.ts', 'the original caught throwing left shift operand skips the right increment'],
  ['addition.ts', 'a caught throwing left addition operand leaves the local RHS and result uncommitted'],
  ['signed-prefix.ts', 'a failing left operand also skips a stable numeric prefix update'],
  ['numeric-operators.ts', 'plain Numeric subtraction, multiplication and division use the same completion rule'],
  ['assignment-snapshot.ts', 'the left snapshot survives one same-target right assignment only on success'],
  ['update-snapshot.ts', 'reading a Number left snapshot and postincrementing its source do not reread either operand'],
  ['right-throws.ts', 'a direct throwing RHS still runs once after the left result and jumps to catch'],
  ['both-calls.ts', 'the first throw wins and catch receives its original Number payload'],
  ['branch-skip.ts', 'unreached branches do not execute either operand or enter catch'],
  ['finally-order.ts', 'catch and finally see only writes actually committed before the left operand'],
  ['quiet-operands.ts', 'pure scalar arguments, a stable RHS read and a signed RHS literal keep their results'],
  ['unrelated-numeric-control.ts', 'a plain noncall left operand remains on its prior path'],
  ['alias-control.ts', 'a function-valued alias stays off the proved direct-call path'],
  ['nested-and-let-control.ts', 'nested expressions and mutable declaration initializers retain their previous paths'],
  ['loop-control.ts', 'an enclosing loop is not admitted by the no-live-register proof'],
  ['finally-only-control.ts', 'a finally-only region remains outside the handled-catch profile'],
  ['no-try-control.ts', 'an uncaught or caller-handled function keeps the prior emission'],
  ['nested-try-control.ts', 'nested try regions are not newly admitted'],
  ['boundary/any-operand.ts', 'explicit any still produces the original named refusal', 'UNSUPPORTED_ANY_ESCAPE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-caught-numeric-binary-'));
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
