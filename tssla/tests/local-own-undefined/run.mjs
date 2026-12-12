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
  ['own-presence.ts', 'explicit undefined is an own property, unlike omission; null, zero and value reads stay exact'],
  ['same-key-different-object.ts', 'the same optional key has different ownership in three separate local records'],
  ['keys-and-types.ts', 'known undefined writes on reordered number, boolean and string keys remain own'],
  ['literal-spellings.ts', 'quoted and same-spelling field names are recognized; inherited names are not own'],
  ['read-branches.ts', 'the corrected boolean selects the real source branch, with log effects in order'],
  ['field-write-control.ts', 'a written field stays on the ordinary runtime-marker path'],
  ['scalar-nonundefined.ts', 'ordinary zero, false, empty string, null and missing keys stay exact'],
  ['shadowed-object.ts', 'a shadowing Object.hasOwn method is not the builtin'],
  ['effectful-key-and-receiver.ts', 'an effectful receiver and key use the existing path, once each in source order'],
  ['boundary/altered-object-method.ts', 'modifying the builtin method is not a closed region', ['lower', 'UNBOUND']],
  ['boundary/delete-direct.ts', 'deletion of an own key is not a closed use', ['lower', 'DELETE']],
  ['boundary/delete-through-alias.ts', 'deletion via an alias is not admitted', ['lower', 'DELETE']],
  ['boundary/direct-in-bounded.ts', 'the independent in operator contract is not widened', ['lower', 'IN_OPERATOR']],
  ['boundary/omitted-and-own-same-record.ts', 'a partial typed literal with an ownership observer is not newly admitted', ['check', 'UnknownRegister']],
  ['boundary/writes-capture.ts', 'mutation from a nested function is not admitted', ['lower', 'DELETE']],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-local-own-undefined-'));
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
        const [stage, code] = boundary;
        await t.test('the prior ' + stage + ' boundary is not promoted to native execution', () => {
          const ir = path.join(cwd, 'case.sa');
          const lowerArgs = [translator, src, ir];
          if (stage === 'lower') {
            const lower = run('TSA lower', process.execPath, lowerArgs, cwd, 3);
            assert.ok(lower.stderr.toString().startsWith('REJECT UNSUPPORTED_' + code + ' '));
          } else {
            run('TSA lower', process.execPath, lowerArgs, cwd);
            const check = run('SA scope check', sa, ['check', ir], cwd, 1);
            assert.ok(check.stderr.toString().includes('error[' + code + ']'));
          }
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
