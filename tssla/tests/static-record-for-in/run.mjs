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
  ['declared.ts', 'the measured standalone declared record enumerates its own keys'],
  ['key-order.ts', 'canonical array-index keys precede insertion-ordered strings'],
  ['actual-keys.ts', 'actual enumerable keys and order come from the literal, not the type layout'],
  ['literal-and-empty.ts', 'pure object expressions and empty iteration'],
  ['control.ts', 'nested labeled and unlabeled break/continue preserve loop order and effects'],
  ['throw.ts', 'an exception escapes iteration without losing raw effects or using a stale reference'],
  ['other-loops.ts', 'classic for and ordinary for-of are unchanged'],
  ['named/declared.ts', 'the original function-local const record now enumerates'],
  ['named/order.ts', 'literal scalar arguments, actual key order, and repeated calls'],
  ['named/early-return.ts', 'a scalar return from a loop needs no live cursor or receiver'],
  ['named/control.ts', 'a function loop supports nested labels and a caught throw'],
  ['named/empty.ts', 'pure inline and empty loops preserve the function result'],
  ['boundary/accessor.ts', 'an accessor is not a static data property', true],
  ['boundary/alias.ts', 'a record used as another value is not a closed receiver', true],
  ['boundary/array.ts', 'an array receiver is outside the static record rule', true],
  ['boundary/call.ts', 'a call receiver is not effect-free', true],
  ['boundary/computed.ts', 'a computed key is outside the data-literal rule', true],
  ['boundary/effectful-literal.ts', 'an effectful initializer cannot be elided', true],
  ['boundary/existing-binding.ts', 'assignment to a pre-existing iteration binding is outside the const rule', true],
  ['boundary/exported.ts', 'an exported record is not private to standalone entry', true],
  ['boundary/imported.ts', 'a second loaded module is outside the standalone rule', true],
  ['boundary/let-binding.ts', 'a mutable iteration declaration is outside the const rule', true],
  ['boundary/mutable-receiver.ts', 'a mutable receiver is not a fixed record', true],
  ['boundary/mutation.ts', 'a property write invalidates the static receiver proof', true],
  ['boundary/opaque-read.ts', 'non-iteration receiver references are outside the closed proof', true],
  ['boundary/prototype.ts', 'a custom prototype must not be replaced with own keys', 'UNSUPPORTED_PROTO_MUTATION'],
  ['boundary/spread.ts', 'spread properties do not come from a static own-key list', true],
  ['boundary/named-captured-key.ts', 'iteration-local captured keys require a different lexical lifetime', true],
  ['boundary/named-computed.ts', 'a named function does not permit computed record keys', true],
  ['boundary/named-default-param.ts', 'a default parameter is outside the primitive call envelope', true],
  ['boundary/named-effectful-arg.ts', 'an effectful argument is outside the primitive call envelope', true],
  ['boundary/named-escaped.ts', 'a local record alias is still outside the closed proof', true],
  ['boundary/named-exported.ts', 'the function must be private to the standalone module', true],
  ['boundary/named-parameter-record.ts', 'a parameter is not a proven literal receiver', true],
  ['boundary/named-property-write.ts', 'mutation in a named function remains outside the closed proof', true],
  ['boundary/named-second-function.ts', 'a second callable declaration is outside the single-function envelope', true],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-static-record-for-in-'));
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
          const code = outsideScope === true ? 'UNSUPPORTED_STMT_ForInStatement' : outsideScope;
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
