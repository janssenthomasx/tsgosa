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
  ['original.ts', 'the original signed Number shift wraps and masks at 32 bits'],
  ['compound-result.ts', 'a stable numeric local stores and returns the signed result with one RHS evaluation'],
  ['signed-wrap.ts', 'the sign bit is interpreted before shifting across both 32-bit edges'],
  ['fractional.ts', 'truncate large and small fractions toward zero on both sides before wrapping'],
  ['nonfinite.ts', 'NaN, infinities, signed zero and tiny Number operands use the expected 32-bit word'],
  ['wide-finite.ts', 'representable values around 2**84 and larger keep exactly the appropriate low word'],
  ['count-modulo.ts', 'negative, wide and ordinary shift counts mask to five bits'],
  ['precedence.ts', 'operator precedence, same-level shifts and compound assignments follow TypeScript'],
  ['compound-snapshot.ts', 'a same-target RHS assignment does not replace the previously read left operand'],
  ['binary-order.ts', 'both Number operands evaluate in order and once, including a discarded result'],
  ['compound-throw.ts', 'a throwing RHS does not write the previously read local'],
  ['bounded-loop.ts', 'repeated local signed shifts keep the same signed Number value'],
  ['other-operators-control.ts', 'unsigned shifting and unaffected ordinary operators retain their previous results'],
  ['fallback-compound-control.ts', 'module, field, parameter and captured small numeric assignments retain their old lowering'],
  ['boundary/any-operand.ts', 'explicit any still has the original named refusal', 'UNSUPPORTED_ANY_ESCAPE'],
  ['boundary/bigint-operand.ts', 'BigInt shifts remain outside this Number profile', 'UNSUPPORTED_BIGINT'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-signed-numeric-shift-'));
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
