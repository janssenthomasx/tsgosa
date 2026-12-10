#!/usr/bin/env python3
"""Template-generate slot x consumer differential probes.
Goldens are produced by running Node on the same probe (strip-types),
never hand-written. Each probe feeds absent (any[] OOB), null (any[]
null elem) and a present value into a typed slot parameter.
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PROBES = os.path.join(HERE, 'probes')
GOLD = os.path.join(HERE, 'goldens')
os.makedirs(PROBES, exist_ok=True)
os.makedirs(GOLD, exist_ok=True)

# slot -> (param type, present expr)
SLOTS = {
    'num':   ('number', '42'),
    'bool':  ('boolean', 'true'),
    'str':   ('string', '"hi"'),
    'ptr':   ('number[]', '[1, 2]'),
    'date':  ('Date', 'new Date(0)'),
    'opt':   ('number | undefined | null', '7'),
    'any':   ('any', '42'),
    'union': ('number | string', '42'),
    'unionnull': ('number | null', '42'),
    'unionundef': ('number | undefined', '42'),
}

# consumer group -> body lines using x
GROUPS = {
    'core': [
        'console.log(x === undefined);',
        'console.log(x === null);',
        'console.log(x == null);',
        'console.log(typeof x);',
        'console.log(!x);',
        'console.log(x);',
    ],
    'tostr': ['console.log(`v=${x}`);'],
    'qq': ['console.log(x ?? "FB");'],
    'optchain': ['console.log((x as any)?.length);'],
    'spread': ['console.log({ ...(x as any) });'],
    'instanceof': ['console.log((x as any) instanceof Array);'],
    'asany': ['const a: any = x; console.log(typeof a); console.log(a);'],
    'store': [
        'const box: any[] = [x];',
        'console.log(typeof box[0]);',
        'console.log(box[0]);',
    ],
}

# which groups per slot (focus unknown/untested cells + controls)
PLAN = {
    'num': ['qq', 'optchain', 'spread', 'core'],
    'bool': ['qq', 'optchain', 'spread', 'core'],
    'str': ['spread', 'asany', 'core'],
    'ptr': ['spread', 'instanceof', 'asany', 'core'],
    'date': ['core', 'tostr', 'qq', 'optchain', 'asany', 'store'],
    'opt': ['spread', 'instanceof', 'asany', 'core'],
    'any': ['core', 'spread', 'instanceof'],
    'union': ['core', 'tostr', 'qq', 'optchain', 'spread', 'instanceof'],
    'unionnull': ['core', 'qq'],
    'unionundef': ['core', 'qq'],
}

def gen(slot, group):
    ty, present = SLOTS[slot]
    body = '\n  '.join(GROUPS[group])
    return f"""function f(x: {ty}): void {{
  {body}
}}
const xs: any[] = [null];
f(xs[5]);
f(xs[0]);
f({present});
"""

def main():
    ids = []
    for slot, groups in PLAN.items():
        for g in groups:
            pid = f'rm-{slot}-{g}'
            src = gen(slot, g)
            with open(os.path.join(PROBES, pid + '.ts'), 'w') as fh:
                fh.write(src)
            r = subprocess.run(['node', '--experimental-strip-types',
                                os.path.join(PROBES, pid + '.ts')],
                               capture_output=True, text=True, timeout=30)
            golden = r.stdout
            if r.returncode != 0:
                golden += f'[node rc={r.returncode}]\n'
            with open(os.path.join(GOLD, pid + '.txt'), 'w') as fh:
                fh.write(golden)
            ids.append(pid)
    print('\n'.join(ids))
    print(f'{len(ids)} probes', file=sys.stderr)

if __name__ == '__main__':
    main()
