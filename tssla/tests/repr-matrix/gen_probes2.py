#!/usr/bin/env python3
"""Native-shape consumer probes (no `as any` detour): ?. / instanceof /
spread on the typed slot itself. Goldens from Node strip-types run."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
PROBES = os.path.join(HERE, 'probes'); GOLD = os.path.join(HERE, 'goldens')

CASES = {
 'rm2-num-optchain': ('number', '42', 'console.log(x?.toString());'),
 'rm2-bool-optchain': ('boolean', 'true', 'console.log(x?.toString());'),
 'rm2-str-optchain': ('string', '"hi"', 'console.log(x?.length);'),
 'rm2-ptr-optchain': ('number[]', '[1, 2]', 'console.log(x?.length);'),
 'rm2-date-optchain': ('Date', 'new Date(0)', 'console.log(x?.getTime());'),
 'rm2-opt-optchain': ('number | undefined | null', '7', 'console.log(x?.toString());'),
 'rm2-ptr-instanceof': ('number[]', '[1, 2]', 'console.log(x instanceof Array);'),
 'rm2-opt-instanceof': ('number[] | undefined | null', '[1]', 'console.log(x instanceof Array);'),
 'rm2-ptr-spread': ('number[]', '[1, 2]', 'console.log({ ...x });'),
 'rm2-str-spread': ('string', '"hi"', 'console.log({ ...x });'),
 'rm2-date-qq2': ('Date', 'new Date(0)', 'console.log(x === undefined); console.log(x === null);'),
 'rm2-union-qq': ('number | string | undefined', '42', 'console.log(x ?? "FB"); console.log(typeof x);'),
}
for pid, (ty, present, body) in CASES.items():
    src = f"""function f(x: {ty}): void {{
  {body}
}}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f({present});
"""
    p = os.path.join(PROBES, pid + '.ts')
    open(p, 'w').write(src)
    r = subprocess.run(['node', '--experimental-strip-types', p],
                       capture_output=True, text=True, timeout=30)
    golden = r.stdout + (f'[node rc={r.returncode}]\n' if r.returncode else '')
    open(os.path.join(GOLD, pid + '.txt'), 'w').write(golden)
    print(pid)
print(len(CASES), 'probes', file=sys.stderr)
