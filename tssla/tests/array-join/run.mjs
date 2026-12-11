import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const translator = process.env.TSA_TRANSLATOR || fileURLToPath(new URL('../../translate.mjs', import.meta.url));
const sa = process.env.SA_BIN || 'sa';
const env = { ...process.env, TZ: 'UTC', LC_ALL: 'C' };

function run(command, args, cwd) {
  const r = spawnSync(command, args, { cwd, env, timeout: 180_000, maxBuffer: 8 * 1024 * 1024 });
  assert.ifError(r.error);
  assert.equal(r.signal, null, command + ' received a signal');
  assert.equal(r.status, 0, command + '\n' + r.stdout.toString() + r.stderr.toString());
  return r;
}

for (const [file, purpose] of [
  ['holes.ts', 'join keeps the positions of leading and interior array holes'],
  ['nullish.ts', 'join elides nullish entries but preserves NaN, zero, false and literal words'],
  ['separator.ts', 'join defaults only an undefined separator and leaves String(undefined) unchanged'],
]) {
  test(purpose, () => {
    const cwd = mkdtempSync(path.join(tmpdir(), 'tssla-array-join-'));
    try {
      const src = path.join(here, file);
      const expected = run(process.execPath, ['--no-warnings', '--experimental-strip-types', src], cwd);
      const ir = path.join(cwd, 'case.sa');
      run(process.execPath, [translator, src, ir], cwd);
      const binary = path.join(cwd, process.platform === 'win32' ? 'case.exe' : 'case');
      run(sa, ['build-exe', ir, '-o', binary], cwd);
      const actual = run(binary, [], cwd);
      assert.equal(actual.stdout.toString(), expected.stdout.toString(), 'native stdout must match Node');
      assert.deepEqual(actual.stdout, expected.stdout);
      assert.deepEqual(actual.stderr, expected.stderr);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}
