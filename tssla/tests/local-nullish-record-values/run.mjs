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

for (const [file, purpose, boundary] of [
  ['ordinary-mixed-value.ts', 'the ordinary mixed record preserves explicit null and undefined, omission, zero and false'],
  ['null-subset.ts', 'explicit null gets the declared optional Number representation despite one omitted field'],
  ['undefined-subset.ts', 'explicit undefined gets the optional Number representation despite one omitted field'],
  ['mixed-markers.ts', 'numeric zero, boolean false and empty string are not absent, and nullish scalar kinds stay distinguished'],
  ['field-order-brackets.ts', 'distinct fields retain their values after an omitted field and reordered source keys'],
  ['required-nullish-reads.ts', 'present required nullable fields retain their declared representation beside an omitted optional'],
  ['field-types.ts', 'field reads retain null, undefined and boolean typeof and nullish behavior'],
  ['scalar-projection.ts', 'direct scalar projections into other local variables retain correct values'],
  ['escaped-in-subset.ts', 'a short escaped string retains the exact bytes in a newly supported subset record'],
  ['full-null-value.ts', 'a same-layout explicit null value remains readable'],
  ['full-undefined-value.ts', 'a same-layout explicit undefined value remains readable'],
  ['short-escaped.ts', 'an omitted field and existing escape, zero and false control remain unchanged'],
  ['basic-primitives-strict.ts', 'plain strict number, boolean, string, null and undefined controls remain unchanged'],
  ['effectful-full-control.ts', 'the existing complete-shape initializer retains source evaluation order'],
  ['boundary/escape.ts', 'passing the record itself is not in the local value-read profile', 'UnknownRegister'],
  ['boundary/field-write.ts', 'a written field is not in the closed value-read profile', 'UnknownRegister'],
  ['boundary/effectful-subset.ts', 'a subset initializer with an effectful property is not newly admitted', 'UnknownRegister'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-local-nullish-record-values-'));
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
      if (boundary) {
        await t.test('the prior SA check boundary is not promoted to native execution', () => {
          const ir = path.join(cwd, 'case.sa');
          run('TSA lower', process.execPath, [translator, src, ir], cwd);
          const check = run('SA scope check', sa, ['check', ir], cwd, 1);
          assert.ok(check.stderr.toString().includes('error[' + boundary + ']'));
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
