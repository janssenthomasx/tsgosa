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

function inScratch(utc, body) {
  const dir = mkdtempSync(path.join(tmpdir(), 'tssla-boxed-date-display-'));
  const env = { ...process.env, TZ: 'UTC', LC_ALL: 'C' };
  if (utc) env.TSSLA_DATE_TZ = 'UTC';
  else delete env.TSSLA_DATE_TZ;
  const run = (command, args, expectedCode = 0) => {
    const got = spawnSync(command, args, { cwd: dir, env, timeout: 180_000, maxBuffer: 8 * 1024 * 1024 });
    assert.ifError(got.error);
    assert.equal(got.signal, null, command + ' received a signal');
    assert.equal(got.status, expectedCode, command + '\n' + got.stdout.toString() + got.stderr.toString());
    return got;
  };
  try { body(dir, run); } finally { rmSync(dir, { recursive: true, force: true }); }
}

function matches(file, utc) {
  inScratch(utc, (dir, run) => {
    const src = path.join(here, file);
    const expected = run(process.execPath, ['--no-warnings', '--experimental-strip-types', src]);
    const output = path.join(dir, 'test.sa');
    run(process.execPath, [translator, src, output]);
    const binary = path.join(dir, process.platform === 'win32' ? 'case.exe' : 'case');
    run(sa, ['build-exe', output, '-o', binary]);
    const actual = run(binary, []);
    assert.equal(actual.stdout.toString(), expected.stdout.toString(), 'native stdout must match Node');
    assert.deepEqual(actual.stdout, expected.stdout);
    assert.deepEqual(actual.stderr, expected.stderr);
  });
}

function lowerReject(file, reason, utc) {
  inScratch(utc, (dir, run) => {
    const src = path.join(here, file);
    run(process.execPath, ['--no-warnings', '--experimental-strip-types', src]);
    const got = run(process.execPath, [translator, src, path.join(dir, 'test.sa')], 3);
    assert.match(got.stderr.toString(), reason);
  });
}

test('published Date-as-any probe matches Node without Date String mode', () => {
  matches('../repr-matrix/probes/rm-date-asany.ts', false);
});
test('boxed Date inspect distinguishes invalid Date, null and undefined', () => {
  matches('inspect.ts', false);
});
test('UTC String(boxed Date) differs from inspect and leaves String(undefined) unchanged', () => {
  matches('stringify.ts', true);
});
test('boxed Date String still requires explicit UTC mode', () => {
  lowerReject('stringify.ts', /^REJECT UNSUPPORTED_DATE_LOCAL_TIME\b/m, false);
});
test('escaping and shadowed Date box consumers remain out of scope', () => {
  lowerReject('escape.ts', /^REJECT UNSUPPORTED_DATE_ANY\b/m, true);
  lowerReject('shadowed.ts', /^REJECT UNSUPPORTED_DATE_ANY\b/m, true);
});
test('Date storage into an any array is still rejected', () => {
  lowerReject('../repr-matrix/probes/rm-date-store.ts', /^REJECT UNSUPPORTED_DATE_ANY\b/m, true);
});
test('unrelated flat any array display is unchanged', () => {
  matches('../repr-matrix/probes/rm-ptr-asany.ts', false);
});
