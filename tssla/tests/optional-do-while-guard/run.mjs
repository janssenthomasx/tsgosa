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
  ['original.ts', 'the original post-tested compound optional condition now matches'],
  ['body-first.ts', 'a first false test still has one completed body and no skipped RHS effects'],
  ['labelled-control.ts', 'a nested labelled continue reaches the post-test rather than another body'],
  ['shadow-scope.ts', 'a body-local shadow does not change the condition binding'],
  ['early-exits.ts', 'break and return do not evaluate the post-test'],
  ['throw-routing.ts', 'both post-test throws happen after the preceding body and skip further work'],
  ['live-after-test.ts', 'the next body sees actual presence after a predicate call mutates the record'],
  ['bounded-repetition.ts', 'the guarded post-test runs a bounded 32768-iteration workload'],
  ['ordinary-control.ts', 'the old nonoptional do and classic for still behave as before'],
  ['call-with-arg.ts', 'an existing successful call-with-argument case is unchanged'],
  ['boundary/active-outer-fact.ts', 'eligibility is not widened by a body invalidating an enclosing fact', true],
  ['boundary/captured.ts', 'a captured record is not a proven local test layout', true],
  ['../optional-classic-for-guard/original.ts', 'the prior classic-for witness now passes in its separate predicate subset'],
  ['boundary/dynamic-key.ts', 'a dynamic key is outside the proved layout', 'UNSUPPORTED_OBJ_FIELD'],
  ['boundary/opaque-parameter.ts', 'a parameter object is not proved own data', true],
  ['boundary/value-context.ts', 'operand-producing expressions are not replaced with predicates', true],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-optional-do-while-guard-'));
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
