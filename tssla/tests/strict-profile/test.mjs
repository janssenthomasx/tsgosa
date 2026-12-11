import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkManifest, sentinelPass, strictVerdict, summarize } from './run.mjs';

const result = (code, stdout = '', stderr = '', status = 'exit') => ({
  code, stdout: Buffer.from(stdout), stderr: Buffer.from(stderr), status,
});
const strictError = "case.ts(1,20): error TS7006: Parameter 'untyped' implicitly has an 'any' type.\n";
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('strict lane classifies only quiet zero as accepted, not a type diagnostic', () => {
  assert.deepEqual(strictVerdict(result(0)), { outcome: 'accepted', diagnostics: [] });
  assert.deepEqual(strictVerdict(result(2, strictError)), { outcome: 'rejected', diagnostics: ['TS7006'] });
  assert.equal(strictVerdict(result(0, strictError)).outcome, 'tool_error');
  assert.equal(strictVerdict(result(2, 'error TS5023: Unknown compiler option.\n')).outcome, 'tool_error');
  assert.equal(strictVerdict(result(2, strictError + 'error TS5023: Unknown compiler option.\n')).outcome, 'tool_error');
  assert.equal(strictVerdict(result(null, '', '', 'timeout')).outcome, 'timeout');
});

test('a Node/native match never recategorizes a strict rejection', () => {
  const row = {
    strict: strictVerdict(result(2, strictError)),
    erase_only: { outcome: 'executed', run: { stdout_sha256: hash('37\n'), stderr_sha256: hash('') } },
    native: { outcome: 'match' },
  };
  assert.equal(sentinelPass(row), true);
  assert.deepEqual(summarize([row]), {
    tsc_strict: { rejected: 1 },
    node_erase_only: { executed: 1 },
    true_native: { match: 1 },
    strict_rejected_node_executed: 1,
    strict_rejected_native_matched: 1,
  });
  assert.equal(sentinelPass({ ...row, strict: strictVerdict(result(0)) }), false);
  assert.equal(sentinelPass({ ...row, erase_only: { ...row.erase_only, outcome: 'nonzero' } }), false);
  assert.equal(sentinelPass({ ...row, erase_only: { ...row.erase_only, run: { ...row.erase_only.run, stdout_sha256: hash('37') } } }), false);
});

test('manifest contains the two unchanged historical fixture sets and rejects drift', () => {
  const manifest = JSON.parse(readFileSync(new URL('./matrix-64.json', import.meta.url), 'utf8'));
  assert.equal(checkManifest(manifest).length, 64);
  assert.equal(manifest.filter(r => r.case_id.startsWith('repr-matrix/')).length, 51);
  assert.throws(() => checkManifest(manifest.slice(1)), /64 rows/);
  assert.throws(() => checkManifest([manifest[1], ...manifest.slice(1)]), /duplicate fixture/);
  assert.throws(() => checkManifest([{ ...manifest[0], source_sha256: '0'.repeat(64) }, ...manifest.slice(1)]),
    /differs from pinned digest/);
});
