#!/usr/bin/env python3
"""d30 scalar instanceof: primitive lhs answers false (JEV
return_false 0.83/0.86); ptr/str null sentinel guard.
Usage: apply_fix.py <translate.mjs> (in place, asserts counts).
Works on baseline d81b9c01 and repr branch (instanceof branch
isomorphic; only the null-guard block differs by absentCond)."""
import sys
path = sys.argv[1]
src = open(path).read()
orig = src

def rep(old, new, n=1):
    global src
    c = src.count(old)
    assert c == n, f'count {c} != {n} for: {old[:90]!r}'
    src = src.replace(old, new)

rep("""    if (!l.reg) { return { reg: c.constI64(0), ty: BOOL }; }""",
    """    if (!l.reg) { return { reg: c.constI64(0), ty: BOOL }; }
    // (d30, JEV return_false 0.83/0.86) A primitive lhs is never an
    // instance of a declared class: answer false instead of loading
    // the scalar register as a vtable pointer (num TRAP bad SA,
    // bool CRASH load 1+0, str OK-by-luck reading the string header).
    const __instScalar = ['num', 'enum', 'bool', 'str', 'date', 'lit', 'sym'];
    if (__instScalar.includes(l.ty.k) ||
        (l.ty.k === 'opt' && __instScalar.includes(l.ty.inner.k))) {
      if (l.present) c.ins('!' + l.present);
      c.ins('!' + l.reg);
      return { reg: c.constI64(0), ty: BOOL };
    }""")

# ptr/str null sentinel (1) guard alongside absent (0)
rep("""    } else {
      // class object or union box: a null pointer is the null member.
      c.ins(chk + ' = eq ' + l.reg + ', 0');
    }""",
    """    } else {
      // class object or union box: absent (0) or null sentinel (1)
      // answers false instead of loading the sentinel as a vtable.
      const chk0 = c.fresh('r'); c.ins(chk0 + ' = eq ' + l.reg + ', 0');
      const chk1 = c.fresh('r'); c.ins(chk1 + ' = eq ' + l.reg + ', 1');
      c.ins(chk + ' = or ' + chk0 + ', ' + chk1);
      c.ins('!' + chk0); c.ins('!' + chk1);
    }""")

open(path, 'w').write(src)
print(f'd30 apply ok: {len(orig.splitlines())} -> {len(src.splitlines())} lines')
