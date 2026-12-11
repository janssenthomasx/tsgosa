import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const here = fileURLToPath(new URL('.', import.meta.url));
const tests = resolve(here, '..');
const repo = resolve(tests, '../..');
const pinned = { node: 'v24.22.3', tsc: '6.0.3', oxc: '0.162.0', sa: 'sa 0.1.11-优化-20e6e650' };
const suites = { 'repr-matrix': 51, 'd30-inst-scalar': 13 };
const strictFlags = ['--ignoreConfig', '--strict', '--noEmit', '--pretty', 'false',
  '--moduleDetection', 'force', '--target', 'esnext', '--skipLibCheck'];
const oracleFlags = ['--no-warnings', '--experimental-strip-types'];
const fixedEnv = { LC_ALL: 'C', TZ: 'UTC', TSSLA_DATE_TZ: 'UTC', SLA_NO_FRESHNESS_CACHE: '1' };
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fileSha = path => sha(readFileSync(path));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const digest = /^[a-f0-9]{64}$/;
const require = (condition, why) => { if (!condition) throw new Error(why); };

export function checkManifest(rows, base = tests) {
  require(Array.isArray(rows) && rows.length === 64, 'manifest must contain exactly 64 rows');
  const actual = new Map();
  for (const [suite, count] of Object.entries(suites)) {
    const dir = join(base, suite, 'probes');
    const names = readdirSync(dir).filter(n => n.endsWith('.ts'));
    require(names.length === count, suite + ': fixture count changed, review the manifest');
    for (const n of names) actual.set(suite + '/' + n.slice(0, -3), join(dir, n));
  }
  return rows.map(row => {
    require(row && typeof row.case_id === 'string' && actual.has(row.case_id),
      'unexpected or duplicate fixture: ' + row?.case_id);
    const source = actual.get(row.case_id);
    actual.delete(row.case_id);
    require(typeof row.source_sha256 === 'string' && digest.test(row.source_sha256)
      && fileSha(source) === row.source_sha256, row.case_id + ': source differs from pinned digest');
    return { ...row, source };
  });
}

function invoke(argv, cwd, env, ms = 60_000) {
  return new Promise(resolveResult => {
    execFile(argv[0], argv.slice(1), { cwd, env, timeout: ms, killSignal: 'SIGKILL',
      encoding: 'buffer', maxBuffer: 8 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
      const code = error ? (Number.isInteger(error.code) ? error.code : null) : 0;
      const status = code !== null ? 'exit' : error.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER'
        ? 'tool_error' : error.killed ? 'timeout' : error.signal ? 'signal' : 'tool_error';
      resolveResult({ status, code, signal: error?.signal ?? null, stdout, stderr,
        ...(status === 'tool_error' ? { detail: error.code || error.message } : {}) });
    });
  });
}

export function strictVerdict(result) {
  const raw = result.stdout.toString('utf8') + '\n' + result.stderr.toString('utf8');
  const all = [...raw.matchAll(/\berror (TS\d+):/g)].map(x => x[1]);
  const located = [...raw.matchAll(/^[^\r\n]+\(\d+,\d+\): error (TS\d+):/gm)].map(x => x[1]);
  const diagnostics = [...new Set(all)];
  let outcome = result.status;
  if (outcome === 'exit') {
    if (result.code === 0 && result.stdout.length === 0 && result.stderr.length === 0) outcome = 'accepted';
    else if ([1, 2].includes(result.code) && all.length && located.length === all.length) outcome = 'rejected';
    else outcome = 'tool_error';
  }
  return { outcome, diagnostics };
}

const count = values => Object.fromEntries([...new Set(values)].sort().map(v => [v, values.filter(x => v === x).length]));

export function summarize(rows) {
  return {
    tsc_strict: count(rows.map(r => r.strict.outcome)),
    node_erase_only: count(rows.map(r => r.erase_only.outcome)),
    true_native: count(rows.map(r => r.native.outcome)),
    strict_rejected_node_executed: rows.filter(r => r.strict.outcome === 'rejected' && r.erase_only.outcome === 'executed').length,
    strict_rejected_native_matched: rows.filter(r => r.strict.outcome === 'rejected' && r.native.outcome === 'match').length,
  };
}

export function sentinelPass(row) {
  return row.strict.outcome === 'rejected' && row.strict.diagnostics.join() === 'TS7006'
    && row.erase_only.outcome === 'executed'
    && row.erase_only.run.stdout_sha256 === sha('37\n')
    && row.erase_only.run.stderr_sha256 === sha('')
    && row.native.outcome === 'match';
}

async function runCase(item, tools, out, env, typeRoots) {
  const { source, source_sha256, case_id } = item;
  const cwd = join(out, case_id);
  mkdirSync(cwd, { recursive: true });
  require(fileSha(source) === source_sha256, case_id + ': source changed before measurement');
  const stage = async (name, argv, timeout) => {
    const got = await invoke(argv, cwd, env, timeout);
    const receipt = { name, status: got.status, exit_code: got.code, signal: got.signal };
    if (got.detail) receipt.detail = got.detail;
    for (const stream of ['stdout', 'stderr']) {
      const path = join(cwd, name + '.' + stream);
      writeFileSync(path, got[stream]);
      receipt[stream + '_path'] = relative(out, path).split(sep).join('/');
      receipt[stream + '_sha256'] = sha(got[stream]);
    }
    return { ...got, receipt };
  };
  const checked = await stage('tsc_strict', [tools.node.path, tools.tsc.path, ...strictFlags, '--typeRoots', typeRoots, source]);
  const strict = { ...strictVerdict(checked), run: checked.receipt };
  const observed = await stage('node_erase_only', [tools.node.path, ...oracleFlags, source], 15_000);
  const erase_only = { outcome: observed.status === 'exit' ? (observed.code === 0 ? 'executed' : 'nonzero') : observed.status,
    run: observed.receipt };
  // Strict rejection and Node failure never skip or relabel the native lane.
  const binary = process.platform === 'win32' ? 'target.exe' : 'target';
  const native = { outcome: 'not_compared', stages: [] };
  for (const [name, cmd, timeout] of [
    ['lower', [tools.node.path, tools.translator.path, source, 'target.sa'], 30_000],
    ['sa_check', [tools.sa.path, 'check', 'target.sa'], 30_000],
    ['build', [tools.sa.path, 'build-exe', 'target.sa', '--no-incremental', '-o', binary], 60_000],
    ['run', [join(cwd, binary)], 8_000],
  ]) {
    const got = await stage(name, cmd, timeout);
    native.stages.push(got.receipt);
    if (got.status !== 'exit') {
      native.outcome = got.status === 'signal' && name === 'run' ? 'trap' : got.status;
      break;
    }
    if (name === 'run') {
      if (erase_only.outcome === 'executed') native.outcome = got.code === observed.code
        && got.stdout.equals(observed.stdout) && got.stderr.equals(observed.stderr) ? 'match' : 'mismatch';
      break;
    }
    if (got.code !== 0) {
      if (name === 'lower') {
        const reject = /^REJECT ([A-Z0-9_]+)\b/m.exec(got.stderr.toString('utf8'))?.[1];
        if (reject) native.diagnostic = reject;
        native.outcome = got.code === 3 && reject && reject !== 'BRIDGE_UNAVAILABLE' ? 'lower_reject' : 'tool_error';
      } else native.outcome = name + '_reject';
      break;
    }
  }
  require(fileSha(source) === source_sha256, case_id + ': source changed during measurement');
  return { case_id, source_sha256, strict, erase_only, native };
}

async function main() {
  const { values } = parseArgs({ options: {
    out: { type: 'string' }, tsc: { type: 'string' }, sa: { type: 'string' },
    'sa-sha256': { type: 'string' }, jobs: { type: 'string', default: '4' },
    'sentinel-only': { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('node tssla/tests/strict-profile/run.mjs --out NEW_DIR --tsc PATH --sa PATH [--sa-sha256 SHA256] [--jobs 4] [--sentinel-only]');
    return 0;
  }
  require(values.out && values.tsc && values.sa, '--out, --tsc and --sa are required');
  const jobs = Number(values.jobs);
  require(Number.isInteger(jobs) && jobs >= 1 && jobs <= 8, '--jobs must be an integer from 1 to 8');
  require(process.version === pinned.node, 'use pinned Node ' + pinned.node);
  require(process.env.TSSLA_TOOLS && process.env.SA_STD_DIR, 'set TSSLA_TOOLS and SA_STD_DIR for the pinned tools');
  const env = { ...process.env, ...fixedEnv };
  delete env.NODE_OPTIONS;
  delete env.NODE_PATH;
  env.TSSLA_TOOLS = realpathSync(env.TSSLA_TOOLS);
  env.SA_STD_DIR = realpathSync(env.SA_STD_DIR);
  const node = realpathSync(process.execPath), tsc = realpathSync(values.tsc), sa = realpathSync(values.sa);
  const tscPackage = json(resolve(dirname(tsc), '../package.json'));
  require(tscPackage.name === 'typescript' && tscPackage.version === pinned.tsc, 'use the pinned TypeScript package ' + pinned.tsc);
  const oxcVersion = json(join(env.TSSLA_TOOLS, 'node_modules/oxc-parser/package.json')).version;
  require(oxcVersion === pinned.oxc, 'use pinned oxc-parser ' + pinned.oxc);
  const saSha = fileSha(sa);
  require(!values['sa-sha256'] || values['sa-sha256'] === saSha, 'SA executable differs from --sa-sha256');
  for (const [argv, expected] of [[[node, tsc, '--version'], 'Version ' + pinned.tsc], [[sa, '--version'], pinned.sa]]) {
    const got = await invoke(argv, repo, env, 15_000);
    require(got.code === 0 && got.stdout.toString('utf8').trimEnd() === expected, 'tool version must be ' + expected);
  }
  const translator = join(repo, 'tssla/translate.mjs');
  const tools = { node: { path: node, version: process.version }, tsc: { path: tsc, version: pinned.tsc },
    oxc: { tools_dir: env.TSSLA_TOOLS, version: oxcVersion }, sa: { path: sa, version: pinned.sa, sha256: saSha, std_dir: env.SA_STD_DIR },
    translator: { path: translator, sha256: fileSha(translator), bridge_sha256: fileSha(join(repo, 'tssla/tssla_bridge.node')) },
  };
  const manifestPath = join(here, 'matrix-64.json');
  const items = values['sentinel-only'] ? [] : checkManifest(json(manifestPath));
  const out = resolve(values.out);
  mkdirSync(out, { recursive: true });
  require(readdirSync(out).length === 0, '--out must be new or empty');
  const typeRoots = join(out, 'empty-type-roots');
  mkdirSync(typeRoots);
  const source = join(here, 'strict-fail-oracle-exec.ts');
  const sentinel = await runCase({ case_id: 'sentinel/strict-fail-oracle-exec', source,
    source_sha256: fileSha(source) }, tools, out, env, typeRoots);
  const rows = new Array(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(items.length, jobs) }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      rows[i] = await runCase(items[i], tools, out, env, typeRoots);
    }
  }));
  const summary = summarize(rows);
  const complete = [sentinel, ...rows].every(r =>
    [r.strict, r.erase_only, r.native].every(lane => !['tool_error', 'timeout', 'signal'].includes(lane.outcome)));
  const sentinel_ok = sentinelPass(sentinel);
  const report = { schema_version: 1, profile: 'TSA-STRICT-PROFILE', scope: items.length ? 'historical-64' : 'sentinel-only',
    platform: process.platform + '-' + process.arch, tools, environment: fixedEnv, strict_flags: [...strictFlags, '--typeRoots', typeRoots],
    oracle_flags: oracleFlags, manifest_sha256: fileSha(manifestPath), case_count: rows.length,
    complete, sentinel_ok, summary, sentinel, rows };
  writeFileSync(join(out, 'profile.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ scope: report.scope, complete, sentinel_ok, ...summary }, null, 2));
  if (!complete) return 2;
  return sentinel_ok ? 0 : 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error('TSA strict profile incomplete: ' + error.message);
    process.exitCode = 2;
  });
}
