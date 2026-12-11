import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isAbsent, materializeAbsent } from '../../repr.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const translator = process.env.TSA_TRANSLATOR || fileURLToPath(new URL('../../translate.mjs', import.meta.url));
const sa = process.env.SA_BIN || 'sa';
const irOnly = process.env.TSA_IR_ONLY === '1';
const env = { ...process.env, TZ: 'UTC', LC_ALL: 'C' };

function run(command, args, cwd) {
  const res = spawnSync(command, args, { cwd, env, maxBuffer: 8 * 1024 * 1024, timeout: 90_000 });
  assert.ifError(res.error);
  assert.equal(res.signal, null, `${command} ${args.join(' ')} received a signal`);
  assert.equal(res.status, 0, `${command} ${args.join(' ')} failed:\n${res.stdout}${res.stderr}`);
  return res;
}

function compare(stem, inspect) {
  const temp = mkdtempSync(path.join(tmpdir(), 'tssla-value-presence-'));
  try {
    const input = path.join(here, `${stem}.ts`);
    const output = path.join(temp, `${stem}.sa`);
    const oracle = run(process.execPath, ['--no-warnings', '--experimental-strip-types', input], temp);
    run(process.execPath, [translator, input, output], temp);
    if (!irOnly) {
      const native = path.join(temp, process.platform === 'win32' ? 'case.exe' : 'case');
      run(sa, ['build-exe', output, '-o', native], temp);
      const actual = run(native, [], temp);
      assert.equal(actual.stdout.toString(), oracle.stdout.toString(), 'native stdout must match the Node reference');
      assert.deepEqual(actual.stdout, oracle.stdout, 'stdout differs at the byte level');
      assert.deepEqual(actual.stderr, oracle.stderr, 'stderr differs at the byte level');
    }
    inspect(readFileSync(output, 'utf8'));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

function saFunction(source, name) {
  const start = source.indexOf(`\n@${name}(`);
  assert.ok(start >= 0, `missing SA function: ${name}`);
  const end = source.indexOf('\n@', start + 1);
  return source.slice(start + 1, end < 0 ? undefined : end);
}

test('a parse failure is a present NaN, not a numeric or Date absence sentinel', () => {
  compare('nan-presence', (source) => {
    for (const name of ['__ts_parse_int', '__ts_parse_float', '__ts_date_parse', '__ts_to_number']) {
      const ownBody = saFunction(source, name);
      const bits = /^L_NAN:\n(?:    ![^\n]*\n)*    nan = bitcast (\d+) as f64\n    return nan$/m.exec(ownBody)?.[1];
      assert.ok(bits, `missing explicit NaN return in ${name}`);
      const bytes = new DataView(new ArrayBuffer(8));
      bytes.setBigUint64(0, BigInt(bits));
      const num = bytes.getFloat64(0);
      assert.ok(Number.isNaN(num), `${name} must return NaN on parse failure`);
      for (const kind of ['num', 'date']) {
        assert.equal(isAbsent(kind, num), null, `${name} emitted a reserved ${kind} absence value`);
      }
    }
  });
});

test('Date truthiness distinguishes object presence from the millisecond value', () => {
  compare('date-truthiness', (source) => {
    const report = saFunction(source, 'f_date_truthiness_report');
    for (const kind of ['undefined', 'null']) {
      const { bits } = materializeAbsent('date', kind);
      assert.match(report, new RegExp(`\\b(?:eq|ne) r\\d+, ${bits}\\b`), `did not test the ${kind} discriminator`);
    }
  });
});
