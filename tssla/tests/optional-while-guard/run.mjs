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
  ['retest-record.ts', 'a compound while sees current optional values on each visit'],
  ['short-circuit-control.ts', 'shortcuts, continue and break preserve side-effect counts'],
  ['throw-routing.ts', 'a thrown condition exits before another body execution'],
  ['live-optional-values.ts', 'conditions and the body observe changed presence through the same object'],
  ['local-and-falsy.ts', 'optional local and field truthiness respects absence, zero, NaN, empty and false'],
  ['bounded-repetition.ts', 'the guarded back edge runs through a bounded 32768-iteration workload'],
  ['nested-return.ts', 'an inner labelled continue retests the outer loop and permits an early return'],
  ['ordinary-control.ts', 'scalar while, do-while and classic for still behave as before'],
  ['boundary/active-outer-fact.ts', 'an already-narrowed enclosing context is not widened', true],
  ['boundary/call-with-arg.ts', 'a predicate call with arguments keeps the previous lowering', true],
  ['boundary/captured.ts', 'a captured record is not a proven local slot', true],
  ['../optional-classic-for-guard/original.ts', 'the prior classic-for witness now passes in its separate predicate subset'],
  ['../optional-do-while-guard/original.ts', 'the original post-tested do-while now passes through its separate predicate rule'],
  ['boundary/dynamic-key.ts', 'an effectful property key is outside the proven layout', 'UNSUPPORTED_OBJ_FIELD'],
  ['boundary/opaque-parameter.ts', 'a parameter object does not prove own data fields', true],
  ['boundary/value-context.ts', 'operand-valued expressions remain separate from condition lowering', true],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-optional-while-guard-'));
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
          const code = outsideScope === true ? 'UNSUPPORTED_UNION_COERCE' : outsideScope;
          assert.deepEqual(lower.stderr.toString().split(/\s+/).slice(0, 2), ['REJECT', code]);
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
        assert.equal(actual.stdout.toString(), expected.stdout.toString(), 'native stdout must match Node');
        assert.deepEqual(actual.stdout, expected.stdout);
        assert.deepEqual(actual.stderr, expected.stderr);
      });
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}
