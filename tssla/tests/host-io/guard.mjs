// Run with the repository's regular bridge and TSSLA_TOOLS configured.
import { strict as assert } from 'node:assert';
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { translate } from '../../translate.mjs';

const dir = mkdtempSync(join(tmpdir(), 'host-io-'));
const file = join(dir, 'probe.ts');
const original = process.env.TSSLA_HOST_IO;
const compile = src => {
  writeFileSync(file, src);
  return translate(file);
};
try {
  delete process.env.TSSLA_HOST_IO;
  const ambient = 'declare function hostArgc(): number; console.log(hostArgc());';
  const local = 'function hostArgc(): number { return 41; } console.log(hostArgc());';
  const ordinary = compile(local);
  assert.doesNotMatch(ordinary, /@__ts_host_/);
  assert.throws(() => compile(ambient), /explicit TSSLA_HOST_IO=1/);
  process.env.TSSLA_HOST_IO = '1';
  assert.match(compile(ambient), /call @__ts_host_argc\(\)/);
  assert.equal(compile(local), ordinary);
  assert.doesNotMatch(compile('function hostCity(): string { return "Lisbon"; } console.log(hostCity());'), /@__ts_host_/);
  for (const invalid of [
    'declare function hostArgc(): string; console.log(hostArgc());',
    'declare function hostArgv(n: number): string; console.log(hostArgv());',
    'declare function hostArgv(n: number): string; console.log(hostArgv("a"));',
    'declare function hostArgv(n?: number): string; console.log(hostArgv(0));',
  ]) assert.throws(() => compile(invalid), /unsupported declaration or call shape/);
  assert.equal(compile(local), ordinary); // no prelude leakage after a refusal
  console.log('host-io guard: ok');
} finally {
  if (original === undefined) delete process.env.TSSLA_HOST_IO;
  else process.env.TSSLA_HOST_IO = original;
  unlinkSync(file);
  rmdirSync(dir);
}
