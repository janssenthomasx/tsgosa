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
  ['required-fields.ts', 'direct scalar fields keep their layout and update only the chosen field'],
  ['optional-fields.ts', 'nullable and absent fields retain null flavor and scalar truthiness'],
  ['stable-handle.ts', 'read and write the same pinned handle across a side-effecting RHS'],
  ['throw-and-scope.ts', 'a throw does not commit a field write and lexical shadowing is preserved'],
  ['ordinary-field.ts', 'existing field reads, coalescing and plain writes are unchanged'],
  ['../local-truthy-assignments/selected-effects.ts', 'local scalar logical assignments remain unchanged'],
  ['bracket-field-positions.ts', 'literal keys address their exact slots and preserve adjacent fields'],
  ['bracket-scalar-states.ts', 'literal-key operations preserve null, undefined, falsy values and NaN'],
  ['bracket-reference-effects.ts', 'literal-key read and write share the old reference across effects and throws'],
  ['bracket-dot-narrowing.ts', 'literal-key writes invalidate the corresponding dot-field narrowing'],
  ['bracket-key-spelling.ts', 'empty and numeric-looking strings are exact static keys, not numeric coercion'],
  ['alias-literal-bracket.ts', 'a closed exact-layout const alias works as the literal-key target'],
  ['alias-identity.ts', 'an exact-layout alias is the identical record with unchanged adjacent fields'],
  ['alias-member-narrows.ts', 'ordinary and logical writes invalidate both proven spellings'],
  ['alias-rhs-effects.ts', 'same-record RHS effects precede the write, and a throw skips the commit'],
  ['alias-existing-identity.ts', 'ordinary identity and simple writes remain unchanged'],
  ['boundary/numeric-key.ts', 'a numeric operand is not a string literal key', true],
  ['boundary/const-key.ts', 'an identifier is not a string literal key', true],
  ['boundary/dynamic-call.ts', 'an effectful key expression is not evaluated by the scoped lowering', true],
  ['boundary/array-key.ts', 'a literal key does not grant array access the data-record proof', true],
  ['boundary/accessor.ts', 'a literal key does not grant accessor receivers data-record proof', true],
  ['boundary/computed-initializer.ts', 'a literal key does not grant computed object initializers data-record proof', true],
  ['boundary/alias-reordered.ts', 'structural field reordering cannot establish a transparent alias', true],
  ['boundary/alias-optional-layout.ts', 'a different presence layout cannot establish a transparent alias', true],
  ['boundary/alias-escaped.ts', 'passing the record is outside the closed alias rule', true],
  ['boundary/alias-frozen.ts', 'a record passed to Object.freeze is outside the closed alias rule', true],
  ['boundary/alias-captured.ts', 'a capture is outside the closed alias rule', true],
  ['boundary/alias-multiple.ts', 'a chain of multiple aliases is outside the closed pair rule', true],
  ['boundary/alias-mutable.ts', 'a mutable alias is outside the closed pair rule', true],
  ['boundary/alias-shadowed.ts', 'shadowing is outside the unambiguous pair rule', true],
  ['boundary/alias-factory.ts', 'a factory result cannot establish data-record provenance', true],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-direct-field-logical-assignment-'));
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
          assert.match(lower.stderr.toString(), /^REJECT UNSUPPORTED_LOGICAL_ASSIGN_TARGET(?: |$)/);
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
