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
  ['original.ts', 'the original classic for compound optional test now executes'],
  ['init-update-order.ts', 'initialization runs once and a continue reaches the update'],
  ['lexical-scope.ts', 'body and enclosing let shadows do not change the header binding'],
  ['continue-and-exits.ts', 'a nested labelled continue updates while break and return skip it'],
  ['throw-routing.ts', 'the initializer, test, and update can each throw without later loop effects'],
  ['update-throw-pure-test.ts', 'a throwing update does not start another body even when the next test is pure'],
  ['live-update.ts', 'the test observes current absence after a direct scalar update call'],
  ['or-condition.ts', 'OR skips its right side until a post-update test needs it'],
  ['bounded-repetition.ts', 'a bounded 32768-iteration guard runs and maintains its update slot'],
  ['ordinary-control.ts', 'ordinary classic for and do-while remain unchanged'],
  ['boundary/active-outer-fact.ts', 'an already-narrowed enclosing context stays outside the proof', true],
  ['boundary/captured-let.ts', 'captured iteration bindings require fresh per-iteration environments', true],
  ['boundary/dynamic-key.ts', 'a dynamic field lookup cannot prove a scalar slot', 'UNSUPPORTED_OBJ_FIELD'],
  ['boundary/expression-init.ts', 'expression initializer remains outside the simple let rule', true],
  ['boundary/function-var.ts', 'var is not a block-scoped let', true],
  ['boundary/opaque-parameter.ts', 'a typed object parameter does not establish own data fields', true],
  ['boundary/sequence-update.ts', 'a sequence update is outside the bounded header proof', true],
  ['boundary/value-context.ts', 'an operand-valued expression keeps its previous lowering', true],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-optional-classic-for-guard-'));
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
