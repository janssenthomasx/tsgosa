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
  ['original.ts', 'the original caught left throw skips the side effect in the right call arguments'],
  ['ordered-arguments.ts', 'reads before and after a single update and the left snapshot preserve their exact order'],
  ['discarded-shift.ts', 'the right argument update in a discarded shift is still skipped on a left throw'],
  ['decrement.ts', 'both prefix and postfix Number decrements remain per-argument and execute at most once'],
  ['argument-positions.ts', 'first and last updates, parentheses, and adjacent pure boolean arguments keep their positions'],
  ['snapshot.ts', 'the left original Number survives a same-local update that changes the right argument'],
  ['branch-skip.ts', 'an untaken branch starts neither operand; taken branches respect left completion'],
  ['finally-throws.ts', 'right throws preserve argument writes while left throws leave them undone and preserve finally order'],
  ['plain-control.ts', 'the earlier plain-argument P36 profile retains its result'],
  ['multiple-updates-control.ts', 'two update arguments are outside the added bounded profile'],
  ['other-effects-control.ts', 'left updates and right assignment arguments keep the earlier path'],
  ['alias-control.ts', 'a function-valued RHS alias is not treated as a proved direct call'],
  ['parameter-capture-control.ts', 'a parameter or captured update target is outside the stable numeric local proof'],
  ['no-try-control.ts', 'a statement outside a caught region keeps the previous path'],
  ['rest-control.ts', 'an ordinary rest parameter keeps its previous path'],
  ['nested-control.ts', 'nested operands remain outside the direct contained expression profile'],
  ['boundary/any-update.ts', 'an explicit any update retains its named refusal', 'UNSUPPORTED_ANY_ESCAPE'],
]) {
  test(purpose, async (t) => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-caught-right-call-update-'));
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
