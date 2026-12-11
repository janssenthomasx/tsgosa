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
  ['original.ts', 'the measured Number shift uses a 32-bit unsigned word even for the high bit'],
  ['compound-result.ts', 'a plain numeric local stores and returns the same uint32 result, with one RHS evaluation'],
  ['fractional.ts', 'signed fractions truncate toward zero before modulo, including large finite fractions'],
  ['nonfinite.ts', 'both +/-0, NaN, infinities and subnormals give the standard numeric shift results'],
  ['wide-finite.ts', 'binary64 values either side of 2**84 retain exactly their integer low word'],
  ['count-modulo.ts', 'the converted distance uses only its low five bits'],
  ['compound-snapshot.ts', 'a compound shift reads the old local before an assigning RHS'],
  ['binary-order.ts', 'numeric operands are evaluated once, left to right, including discarded results'],
  ['compound-throw.ts', 'a throw in the RHS leaves the previously read local unchanged'],
  ['bounded-loop.ts', 'repeated local compound shifts use the same numeric profile'],
  ['nonshift-control.ts', 'other arithmetic and bitwise operators keep their existing working scalar profile'],
  ['module-compound-control.ts', 'module binding assignment retains its previous lowering'],
  ['member-compound-control.ts', 'record field assignment retains its previous lowering'],
  ['captured-compound-control.ts', 'captured local assignment retains its previous lowering'],
  ['parameter-compound-control.ts', 'assignment to a function parameter retains its previous lowering'],
  ['rest-control.ts', 'ordinary fixed numeric rest argument evaluation is not changed'],
  ['boundary/any-operand.ts', 'explicit any operands still get the named refusal', 'UNSUPPORTED_ANY_ESCAPE'],
  ['boundary/mixed-optional-logical.ts', 'logical results with mixed optional scalar kinds retain the old refusal', 'UNSUPPORTED_UNION_COERCE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-unsigned-numeric-shift-'));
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
