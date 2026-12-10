#!/usr/bin/env python3
"""repr-matrix convergence: table-driven absent/null handling.
Usage: apply_fix.py <translate.mjs path>  (edits in place, asserts counts)
"""
import sys

path = sys.argv[1]
src = open(path).read()
orig = src

def rep(old, new, n=1):
    global src
    c = src.count(old)
    assert c == n, f'count {c} != {n} for: {old[:90]!r}'
    src = src.replace(old, new)

# 1. import repr table
rep("import { mapTsrsType } from './map-tsrs-type.mjs';",
    "import { mapTsrsType } from './map-tsrs-type.mjs';\n"
    "import { REPR, materializeAbsent } from './repr.mjs';")

# 2. UNDEF_NUM_BITS from table + NULL_NUM_BITS
rep("""// undefined sentinel bits for numeric slots (quiet NaN, payload 1)
export const UNDEF_NUM_BITS = '9221120237041090561';""",
    """// absent sentinel bits for numeric slots (quiet NaN payload 1 =
// undefined, payload 2 = null; repr.mjs table, repr-matrix segment)
export const UNDEF_NUM_BITS = REPR.num.absentBits;
export const NULL_NUM_BITS = REPR.num.nullBits;""")

# 3. producer: coerce undef/null literal into a slot -> absentSentinel
rep("""      // undefined/null flowing into a scalar slot (e.g. an explicit undefined
      // argument for a defaulted parameter): use the sentinel / JS conversion
      if (t.k === 'num' || t.k === 'enum') {
        if (val.ty.k === 'null') { const z = this.fresh('r'); this.ins(z + ' = 0.0'); return { reg: z, ty: t }; }
        return { reg: this.undefSentinel(t), ty: t };
      }
      if (t.k === 'bool') { const z = this.fresh('r'); this.ins(z + ' = 0'); return { reg: z, ty: t }; }
      // (ptr-slot) explicit null into a ptr slot is the 1 sentinel,
      // explicit undefined the 0 sentinel.
      if (val.ty.k === 'null' && isPtrKind(t.k)) return { reg: this.nullSentinel(), ty: t };
      return { reg: this.undefSentinel(t), ty: t };""",
    """      // (repr-matrix) undefined/null flowing into a slot materializes
      // the table sentinel for its kind (num NaN payload 1/2, bool
      // -1/-2, str/ptr 0/1, date epoch0 registered).
      return { reg: this.absentSentinel(t, val.ty.k === 'null' ? 'null' : 'undefined'), ty: t };""")

# 4. producer: opt(any) storeAbsent scalar arms -> absentSentinel
rep("""        let z;
        if (t.k !== 'opt' && presentWord === 2 && (t.k === 'num' || t.k === 'enum')) { z = this.fresh('r'); this.ins(z + ' = 0.0'); }
        else if (t.k !== 'opt' && presentWord === 2 && t.k === 'bool') z = this.constI64(0);
        else if (t.k !== 'opt' && presentWord === 2 && t.k === 'str') z = this.litStr('null').reg;
        else if (t.k !== 'opt' && presentWord === 0 && innerT.k === 'str') z = this.undefSentinel(innerT); // (string-slot) 0 sentinel, consumers guard
        else if (t.k !== 'opt' && presentWord === 2 && isPtrKind(innerT.k)) z = this.nullSentinel(); // (ptr-slot)
        else z = this.undefSentinel(innerT);""",
    """        // (repr-matrix) scalar target materializes the table sentinel
        // for the absent kind; opt target payload stays the undef
        // sentinel (present word carries the kind).
        const z = t.k === 'opt' ? this.undefSentinel(innerT)
          : this.absentSentinel(innerT, presentWord === 2 ? 'null' : 'undefined');""")

# 5. producer: any storeAbsent scalar arms -> absentSentinel
rep("""        if ((t.k === 'obj' || t.k === 'arr') && !isNullKind) z = this.undefSentinel(t);""",
    """        if ((t.k === 'obj' || t.k === 'arr') && !isNullKind) z = this.absentSentinel(t, 'undefined');""")
rep("""        else if (isNullKind && isPtrKind(t.k)) z = this.nullSentinel();
        else if (t.k === 'obj' || t.k === 'arr') z = zeroObjArr();
        else if (isNullKind && (t.k === 'num' || t.k === 'enum')) { z = this.fresh('r'); this.ins(z + ' = 0.0'); }
        else if (isNullKind && t.k === 'bool') z = this.constI64(0);
        else if (isNullKind && t.k === 'str') z = this.litStr('null').reg;
        else if (!isNullKind && t.k === 'str') z = this.undefSentinel(t); // (string-slot) 0 sentinel, consumers guard
        else z = this.undefSentinel(t);""",
    """        // (repr-matrix) every slot kind materializes the table
        // sentinel for the absent kind (ptr/obj/arr null = 1, not a
        // zero substitute; scalar second sentinel for null).
        else z = this.absentSentinel(t, isNullKind ? 'null' : 'undefined');""")

# 6. boxAny: str null sentinel + num/bool sentinel dispatch
rep("""    if (val.ty.k === 'str' || isPtrKind(val.ty.k)) {
      // (string-slot) absent string slot boxes as undefined (tag 4),
      // not as a string with a 0 payload every any consumer derefs.
      // (ptr-slot) absent ptr slot boxes tag 4, null ptr slot tag 3.""",
    """    if (val.ty.k === 'num' || val.ty.k === 'enum' || val.ty.k === 'bool') {
      // (repr-matrix) scalar sentinel boxes by absent kind (tag 4
      // undefined / tag 3 null), not as a present num/bool payload.
      const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
      const Le = this.newLabel('BASCE');
      const arm = (cond, absentTy) => {
        const Lz = this.newLabel('BASCZ'), Lnz = this.newLabel('BASCNZ');
        this.fn.br(cond, Lz, Lnz);
        this.fn.block(Lz);
        this.ins('!' + val.reg);
        const bb = this.boxAny({ reg: null, ty: absentTy });
        this.ins('store ' + slot + '+0, ' + bb + ' as ptr'); this.ins('!' + bb);
        this.fn.jmp(Le);
        this.fn.block(Lnz);
      };
      arm(absentCond(this, val, 'undefined'), UNDEF);
      arm(absentCond(this, val, 'null'), NULLT);
      const b2 = this.fresh('r');
      this.ins(b2 + ' = alloc 16');
      this.ins('store ' + b2 + '+0, ' + tag + ' as i64');
      this.ins('store ' + b2 + '+8, ' + val.reg + ' as ' + saTy(val.ty));
      this.ins('!' + val.reg);
      this.ins('store ' + slot + '+0, ' + b2 + ' as ptr'); this.ins('!' + b2);
      this.fn.jmp(Le);
      this.fn.block(Le);
      const out = this.fresh('r'); this.ins(out + ' = load ' + slot + '+0 as ptr');
      return out;
    }
    if (val.ty.k === 'str' || isPtrKind(val.ty.k)) {
      // (string-slot) absent string slot boxes as undefined (tag 4),
      // not as a string with a 0 payload every any consumer derefs.
      // (ptr-slot) absent ptr slot boxes tag 4, null ptr slot tag 3.
      // (repr-matrix) str null sentinel 1 boxes tag 3 like ptr.""")
rep("""      if (isPtrKind(val.ty.k)) {
        const isOne = this.fresh('r'); this.ins(isOne + ' = eq ' + val.reg + ', 1');
        const Lo = this.newLabel('BAO'), Lp = this.newLabel('BAP');""",
    """      if (isPtrKind(val.ty.k) || val.ty.k === 'str') {
        const isOne = this.fresh('r'); this.ins(isOne + ' = eq ' + val.reg + ', 1');
        const Lo = this.newLabel('BAO'), Lp = this.newLabel('BAP');""")

# 7. truthy bool/str second sentinel
rep("""        const nz = this.fresh('r'); this.ins(nz + ' = ne ' + val.reg + ', 0');
        const ns = this.fresh('r'); this.ins(ns + ' = ne ' + val.reg + ', -1');
        this.ins('!' + val.reg);
        this.ins(c + ' = and ' + nz + ', ' + ns);
        this.ins('!' + nz); this.ins('!' + ns);
        return c;""",
    """        const nz = this.fresh('r'); this.ins(nz + ' = ne ' + val.reg + ', 0');
        const ns = this.fresh('r'); this.ins(ns + ' = ne ' + val.reg + ', ' + REPR.bool.absent);
        const nn = this.fresh('r'); this.ins(nn + ' = ne ' + val.reg + ', ' + REPR.bool.null);
        this.ins('!' + val.reg);
        const a1 = this.fresh('r'); this.ins(a1 + ' = and ' + nz + ', ' + ns);
        this.ins(c + ' = and ' + a1 + ', ' + nn);
        this.ins('!' + nz); this.ins('!' + ns); this.ins('!' + nn); this.ins('!' + a1);
        return c;""")
rep("""      case 'str': {
        // (string-slot) absent string slot is the 0 sentinel: falsy,
        // never dereferenced. Present string judges by length.
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const isZero = this.fresh('r'); this.ins(isZero + ' = eq ' + val.reg + ', 0');""",
    """      case 'str': {
        // (string-slot) absent string slot is the 0 sentinel: falsy,
        // never dereferenced. (repr-matrix) null sentinel 1 likewise.
        // Present string judges by length.
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const z0 = this.fresh('r'); this.ins(z0 + ' = eq ' + val.reg + ', ' + REPR.str.absent);
        const z1 = this.fresh('r'); this.ins(z1 + ' = eq ' + val.reg + ', ' + REPR.str.null);
        const isZero = this.fresh('r'); this.ins(isZero + ' = or ' + z0 + ', ' + z1);
        this.ins('!' + z0); this.ins('!' + z1);""")

# 8. isUndef bool sentinel from table (behavior same)
rep("this.ins(c + ' = eq ' + val.reg + ', -1'); this.ins('!' + val.reg); return c;",
    "this.ins(c + ' = eq ' + val.reg + ', ' + REPR.bool.absent); this.ins('!' + val.reg); return c;")

# 9. absentSentinel method + undef/null delegates (replace bodies)
rep("""  nullSentinel() {
    // (ptr-slot, JEV null_sentinel_one 0.56/0.59) A ptr slot holding JS
    // null is the sentinel 1; absent/undefined stays 0. Consumers test
    // eq 1 for null, eq 0 for undefined, both for nullish/falsy; deref
    // of either traps, as JS throws TypeError on both.
    const z = this.fresh('r'); this.ins(z + ' = 1'); return z;
  }
  undefSentinel(ty) {
    if (ty.k === 'num' || ty.k === 'enum') {
      const b = this.fresh('r');
      this.ins(b + ' = ' + UNDEF_NUM_BITS);
      const v = this.fresh('r');
      this.ins(v + ' = bitcast ' + b + ' as f64');
      this.ins('!' + b);
      return v;
    }
    if (ty.k === 'bool') return this.constI64(-1);
    const z = this.fresh('r'); this.ins(z + ' = 0'); return z;
  }""",
    """  // (repr-matrix, JEV table_driven 1.0/1.0) Materialize the absent
  // sentinel for a slot kind from the repr.mjs table descriptor:
  // num/enum NaN payload 1/2, bool -1/-2, str/ptr 0/1, date epoch0
  // (registered), anything else the 0 sentinel.
  absentSentinel(ty, absentKind) {
    const d = materializeAbsent(ty.k, absentKind);
    if (d.emit === 'nan-bits') {
      const b = this.fresh('r');
      this.ins(b + ' = ' + d.bits);
      const v = this.fresh('r');
      this.ins(v + ' = bitcast ' + b + ' as f64');
      this.ins('!' + b);
      return v;
    }
    if (d.emit === 'const-f64') { const z = this.fresh('r'); this.ins(z + ' = ' + d.value.toFixed(1)); return z; }
    if (d.emit === 'const-i64') return this.constI64(d.value);
    const z = this.fresh('r'); this.ins(z + ' = 0'); return z;
  }
  nullSentinel() { return this.absentSentinel({ k: 'arr' }, 'null'); }
  undefSentinel(ty) { return this.absentSentinel(ty, 'undefined'); }""")

# 10. toStr str/num/bool null sentinel arms
rep("""      case 'str': {
        // (string-slot) absent string slot (0 sentinel) stringifies as
        // JS undefined; a present string (incl. literal 'undefined')
        // passes through unchanged.
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const isZero = this.fresh('r'); this.ins(isZero + ' = eq ' + val.reg + ', 0');
        const Lz = this.newLabel('TSSZ'), Lnz = this.newLabel('TSSNZ'), Le = this.newLabel('TSSE');
        this.fn.br(isZero, Lz, Lnz);
        this.fn.block(Lz);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lnz);""",
    """      case 'str': {
        // (string-slot) absent string slot (0 sentinel) stringifies as
        // JS undefined; (repr-matrix) null sentinel 1 as 'null'; a
        // present string (incl. literals) passes through unchanged.
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const isZero = this.fresh('r'); this.ins(isZero + ' = eq ' + val.reg + ', ' + REPR.str.absent);
        const Lz = this.newLabel('TSSZ'), Lnz = this.newLabel('TSSNZ'), Le = this.newLabel('TSSE');
        this.fn.br(isZero, Lz, Lnz);
        this.fn.block(Lz);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lnz);
        const isOne = this.fresh('r'); this.ins(isOne + ' = eq ' + val.reg + ', ' + REPR.str.null);
        const Lo = this.newLabel('TSSO'), Lp = this.newLabel('TSSP');
        this.fn.br(isOne, Lo, Lp);
        this.fn.block(Lo);
        this.ins('!' + val.reg);
        const nn = this.litStr('null');
        this.ins('store ' + slot + '+0, ' + nn.reg + ' as ptr'); this.ins('!' + nn.reg);
        this.fn.jmp(Le);
        this.fn.block(Lp);""")
# toStr num: payload2 -> 'null' (insert arm before present conversion)
rep("""        const bits = this.fresh('r');
        this.ins(bits + ' = bitcast ' + val.reg + ' as u64');
        const isSent = this.fresh('r');
        this.ins(isSent + ' = eq ' + bits + ', ' + UNDEF_NUM_BITS);
        this.ins('!' + bits);
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const Lt = this.newLabel('TSNT'), Lf = this.newLabel('TSNF'), Le = this.newLabel('TSNE');
        this.fn.br(isSent, Lt, Lf);
        this.fn.block(Lt);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lf);""",
    """        const bits = this.fresh('r');
        this.ins(bits + ' = bitcast ' + val.reg + ' as u64');
        const isSent = this.fresh('r');
        this.ins(isSent + ' = eq ' + bits + ', ' + UNDEF_NUM_BITS);
        const isNullSent = this.fresh('r');
        this.ins(isNullSent + ' = eq ' + bits + ', ' + NULL_NUM_BITS);
        this.ins('!' + bits);
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const Lt = this.newLabel('TSNT'), Lf = this.newLabel('TSNF'), Le = this.newLabel('TSNE');
        this.fn.br(isSent, Lt, Lf);
        this.fn.block(Lt);
        this.ins('!' + isNullSent);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lf);
        const Ln = this.newLabel('TSNN'), Lp = this.newLabel('TSNP');
        this.fn.br(isNullSent, Ln, Lp);
        this.fn.block(Ln);
        this.ins('!' + val.reg);
        const nn = this.litStr('null');
        this.ins('store ' + slot + '+0, ' + nn.reg + ' as ptr'); this.ins('!' + nn.reg);
        this.fn.jmp(Le);
        this.fn.block(Lp);""")
# toStr bool: -2 -> 'null'
rep("""        const isSent = this.fresh('r');
        this.ins(isSent + ' = eq ' + val.reg + ', -1');
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const Lt = this.newLabel('TSBT'), Lf = this.newLabel('TSBF'), Le = this.newLabel('TSBE');
        this.fn.br(isSent, Lt, Lf);
        this.fn.block(Lt);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lf);""",
    """        const isSent = this.fresh('r');
        this.ins(isSent + ' = eq ' + val.reg + ', ' + REPR.bool.absent);
        const isNullSent = this.fresh('r');
        this.ins(isNullSent + ' = eq ' + val.reg + ', ' + REPR.bool.null);
        const slot = this.fresh('s'); this.ins(slot + ' = stack_alloc 8');
        const Lt = this.newLabel('TSBT'), Lf = this.newLabel('TSBF'), Le = this.newLabel('TSBE');
        this.fn.br(isSent, Lt, Lf);
        this.fn.block(Lt);
        this.ins('!' + isNullSent);
        this.ins('!' + val.reg);
        const u = this.litStr('undefined');
        this.ins('store ' + slot + '+0, ' + u.reg + ' as ptr'); this.ins('!' + u.reg);
        this.fn.jmp(Le);
        this.fn.block(Lf);
        const Ln = this.newLabel('TSBN'), Lp = this.newLabel('TSBP');
        this.fn.br(isNullSent, Ln, Lp);
        this.fn.block(Ln);
        this.ins('!' + val.reg);
        const nn = this.litStr('null');
        this.ins('store ' + slot + '+0, ' + nn.reg + ' as ptr'); this.ins('!' + nn.reg);
        this.fn.jmp(Le);
        this.fn.block(Lp);""")

# 11. strictEq null side: scalar second sentinel
rep("""    if (!undefSide && nullSide) {
      const o2 = nullSide === l ? r : l;
      if (isPtrKind(o2.ty.k) && o2.reg) {
        const cond = c.fresh('r'); c.ins(cond + ' = eq ' + o2.reg + ', 1');""",
    """    if (!undefSide && nullSide) {
      const o2 = nullSide === l ? r : l;
      // (repr-matrix) ===null tests the null sentinel of ptr/str
      // (1), bool (-2) and num/enum (NaN payload 2) slots alike.
      if ((isPtrKind(o2.ty.k) || o2.ty.k === 'str' || o2.ty.k === 'bool' ||
           o2.ty.k === 'num' || o2.ty.k === 'enum') && o2.reg) {
        const cond = absentCond(c, o2, 'null');""")

# 12. isNullishVal: scalar/str both sentinels via absentCond
rep("""  if (v.reg && isPtrKind(v.ty.k)) {
    // (ptr-slot) both sentinels are nullish: 0 undefined, 1 null.
    const a = c.fresh('r'); c.ins(a + ' = eq ' + v.reg + ', 0');
    const b = c.fresh('r'); c.ins(b + ' = eq ' + v.reg + ', 1');
    c.ins('!' + v.reg);
    const az = c.fresh('r'); c.ins(az + ' = zext ' + a + ' as i64'); c.ins('!' + a);
    const bz = c.fresh('r'); c.ins(bz + ' = zext ' + b + ' as i64'); c.ins('!' + b);
    c.ins(out + ' = or ' + az + ', ' + bz);
    c.ins('!' + az); c.ins('!' + bz);
    return out;
  }
  if (v.reg && v.ty.k !== 'date' && v.ty.k !== 'union' && v.ty.k !== 'any') {
    const cond = isUndefCond(c, v);
    c.ins('!' + v.reg);
    c.ins(out + ' = zext ' + cond + ' as i64');
    c.ins('!' + cond);
    return out;
  }""",
    """  if (v.reg && v.ty.k !== 'date' && v.ty.k !== 'union' && v.ty.k !== 'any') {
    // (repr-matrix) both absent kinds are nullish in every slot:
    // undefined sentinel or null sentinel (table-driven test).
    const a = absentCond(c, v, 'undefined');
    const b = absentCond(c, v, 'null');
    c.ins('!' + v.reg);
    const az = c.fresh('r'); c.ins(az + ' = zext ' + a + ' as i64'); c.ins('!' + a);
    const bz = c.fresh('r'); c.ins(bz + ' = zext ' + b + ' as i64'); c.ins('!' + b);
    c.ins(out + ' = or ' + az + ', ' + bz);
    c.ins('!' + az); c.ins('!' + bz);
    return out;
  }""")

# 13. genLogical ??: num/enum/bool branch with absentCond nullish test
rep("""    if (l.ty.k === 'str' || isPtrKind(l.ty.k)) {
      // (string-slot) absent string slot (0 sentinel) is undefined:
      // ?? falls through to the right operand.
      // (ptr-slot) both ptr sentinels (0 undefined / 1 null) fall through.
      const resTy = mergeTypes(l.ty.k === 'str' ? STR : l.ty, typeOfExpr(c, e.right));""",
    """    if (l.ty.k === 'str' || isPtrKind(l.ty.k) || l.ty.k === 'num' ||
        l.ty.k === 'enum' || l.ty.k === 'bool') {
      // (string-slot) absent string slot (0 sentinel) is undefined:
      // ?? falls through to the right operand.
      // (ptr-slot) both ptr sentinels (0 undefined / 1 null) fall through.
      // (repr-matrix) num/bool slots likewise: absent sentinel (NaN
      // payload 1/2, -1/-2) falls through; present 0/false stays.
      const resTy = mergeTypes(l.ty.k === 'str' ? STR : l.ty, typeOfExpr(c, e.right));""")
rep("""      let isZero;
      if (isPtrKind(l.ty.k)) {
        const a = c.fresh('r'); c.ins(a + ' = eq ' + l.reg + ', 0');
        const b = c.fresh('r'); c.ins(b + ' = eq ' + l.reg + ', 1');
        const az = c.fresh('r'); c.ins(az + ' = zext ' + a + ' as i64'); c.ins('!' + a);
        const bz = c.fresh('r'); c.ins(bz + ' = zext ' + b + ' as i64'); c.ins('!' + b);
        const o = c.fresh('r'); c.ins(o + ' = or ' + az + ', ' + bz);
        c.ins('!' + az); c.ins('!' + bz);
        isZero = c.fresh('r'); c.ins(isZero + ' = ne ' + o + ', 0'); c.ins('!' + o);
      } else {
        isZero = c.fresh('r'); c.ins(isZero + ' = eq ' + l.reg + ', 0');
      }""",
    """      const ua = absentCond(c, l, 'undefined');
      const na = absentCond(c, l, 'null');
      const isZero = c.fresh('r'); c.ins(isZero + ' = or ' + ua + ', ' + na);
      c.ins('!' + ua); c.ins('!' + na);""")

# 14. typeofValue: null sentinel -> 'object' for scalar kinds too
rep("""    c.fn.block(Lf);
    // (ptr-slot) a null fn/sym slot typeofs 'object', not the static kind.
    if (isPtrKind(v.ty.k)) {
      const isOne = c.fresh('r'); c.ins(isOne + ' = eq ' + v.reg + ', 1');""",
    """    c.fn.block(Lf);
    // (ptr-slot) a null fn/sym slot typeofs 'object', not the static kind.
    // (repr-matrix) scalar null sentinel (num payload2/bool -2/str 1)
    // likewise typeofs 'object'.
    {
      const isOne = absentCond(c, v, 'null');""")

# 15. printValue str/num/bool null arms
rep("""    case 'str': {
      // (string-slot) absent string slot (0 sentinel) prints undefined.
      const isZero = c.fresh('r'); c.ins(isZero + ' = eq ' + v.reg + ', 0');
      const Lz = c.newLabel('PVSZ'), Lnz = c.newLabel('PVSNZ'), Le = c.newLabel('PVSE');
      c.fn.br(isZero, Lz, Lnz);
      c.fn.block(Lz);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lnz);
      c.ins('call ' + P + 'str(' + v.reg + ')'); c.ins('!' + v.reg);""",
    """    case 'str': {
      // (string-slot) absent string slot (0 sentinel) prints undefined;
      // (repr-matrix) null sentinel 1 prints null.
      const isZero = c.fresh('r'); c.ins(isZero + ' = eq ' + v.reg + ', ' + REPR.str.absent);
      const Lz = c.newLabel('PVSZ'), Lnz = c.newLabel('PVSNZ'), Le = c.newLabel('PVSE');
      c.fn.br(isZero, Lz, Lnz);
      c.fn.block(Lz);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lnz);
      const isOne = c.fresh('r'); c.ins(isOne + ' = eq ' + v.reg + ', ' + REPR.str.null);
      const Lo = c.newLabel('PVSO'), Lp = c.newLabel('PVSP');
      c.fn.br(isOne, Lo, Lp);
      c.fn.block(Lo);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_NULL_S, 4)');
      c.fn.jmp(Le);
      c.fn.block(Lp);
      c.ins('call ' + P + 'str(' + v.reg + ')'); c.ins('!' + v.reg);""")
rep("""      const bits = c.fresh('r'); c.ins(bits + ' = bitcast ' + v.reg + ' as u64');
      const isSent = c.fresh('r'); c.ins(isSent + ' = eq ' + bits + ', ' + UNDEF_NUM_BITS); c.ins('!' + bits);
      const Lt = c.newLabel('PVNT'), Lf = c.newLabel('PVNF'), Le = c.newLabel('PVNE');
      c.fn.br(isSent, Lt, Lf);
      c.fn.block(Lt);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lf);
      c.ins('call ' + P + 'num(' + v.reg + ')'); c.ins('!' + v.reg);""",
    """      const bits = c.fresh('r'); c.ins(bits + ' = bitcast ' + v.reg + ' as u64');
      const isSent = c.fresh('r'); c.ins(isSent + ' = eq ' + bits + ', ' + UNDEF_NUM_BITS);
      const isNullSent = c.fresh('r'); c.ins(isNullSent + ' = eq ' + bits + ', ' + NULL_NUM_BITS);
      c.ins('!' + bits);
      const Lt = c.newLabel('PVNT'), Lf = c.newLabel('PVNF'), Le = c.newLabel('PVNE');
      c.fn.br(isSent, Lt, Lf);
      c.fn.block(Lt);
      c.ins('!' + isNullSent);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lf);
      const Ln = c.newLabel('PVNN'), Lp = c.newLabel('PVNP');
      c.fn.br(isNullSent, Ln, Lp);
      c.fn.block(Ln);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_NULL_S, 4)');
      c.fn.jmp(Le);
      c.fn.block(Lp);
      c.ins('call ' + P + 'num(' + v.reg + ')'); c.ins('!' + v.reg);""")
rep("""      const isSent = c.fresh('r'); c.ins(isSent + ' = eq ' + v.reg + ', -1');
      const Lt = c.newLabel('PVBT'), Lf = c.newLabel('PVBF'), Le = c.newLabel('PVBE');
      c.fn.br(isSent, Lt, Lf);
      c.fn.block(Lt);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lf);
      c.ins('call ' + P + 'bool(' + v.reg + ')'); c.ins('!' + v.reg);""",
    """      const isSent = c.fresh('r'); c.ins(isSent + ' = eq ' + v.reg + ', ' + REPR.bool.absent);
      const isNullSent = c.fresh('r'); c.ins(isNullSent + ' = eq ' + v.reg + ', ' + REPR.bool.null);
      const Lt = c.newLabel('PVBT'), Lf = c.newLabel('PVBF'), Le = c.newLabel('PVBE');
      c.fn.br(isSent, Lt, Lf);
      c.fn.block(Lt);
      c.ins('!' + isNullSent);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_UNDEF_S, 9)');
      c.fn.jmp(Le);
      c.fn.block(Lf);
      const Ln = c.newLabel('PVBN'), Lp = c.newLabel('PVBP');
      c.fn.br(isNullSent, Ln, Lp);
      c.fn.block(Ln);
      c.ins('!' + v.reg);
      c.ins('call ' + P + 'const(&TSC_NULL_S, 4)');
      c.fn.jmp(Le);
      c.fn.block(Lp);
      c.ins('call ' + P + 'bool(' + v.reg + ')'); c.ins('!' + v.reg);""")

# 16. absentCond helper + isUndefCond via table (replace isUndefCond)
rep("""export function isUndefCond(c, val) {
  // returns an i1 register: 1 iff val is the undefined sentinel of its type
  const t = val.ty;
  if (t.k === 'opt') { const r = c.fresh('r'); c.ins(r + ' = eq ' + (val.present || '1') + ', 0'); return r; }
  if (t.k === 'num' || t.k === 'enum' || (t.k === 'lit' && t.base.k === 'num')) {
    const b = c.fresh('r'); c.ins(b + ' = bitcast ' + val.reg + ' as i64');
    const r = c.fresh('r'); c.ins(r + ' = eq ' + b + ', ' + UNDEF_NUM_BITS); c.ins('!' + b); return r;
  }
  if (t.k === 'bool') { const r = c.fresh('r'); c.ins(r + ' = eq ' + val.reg + ', -1'); return r; }
  if (t.k === 'null' || t.k === 'undef') { const r = c.fresh('r'); c.ins(r + ' = 1'); return r; }
  const r = c.fresh('r'); c.ins(r + ' = eq ' + val.reg + ', 0'); return r;
}""",
    """// (repr-matrix, JEV table_driven 1.0/1.0) absentCond: i1 register, 1
// iff val holds the absent sentinel of the given kind ('undefined' or
// 'null') for its slot, per the repr.mjs table. Does not consume
// val.reg/val.present. Date (epoch0 registered) and union/any (tag
// dispatch elsewhere) answer constant 0.
export function absentCond(c, val, absentKind) {
  const t = val.ty;
  const undef = absentKind === 'undefined';
  if (t.k === 'opt') { const r = c.fresh('r'); c.ins(r + ' = eq ' + (val.present || '1') + ', ' + (undef ? 0 : 2)); return r; }
  if (t.k === 'num' || t.k === 'enum' || (t.k === 'lit' && t.base.k === 'num')) {
    const b = c.fresh('r'); c.ins(b + ' = bitcast ' + val.reg + ' as i64');
    const r = c.fresh('r'); c.ins(r + ' = eq ' + b + ', ' + (undef ? UNDEF_NUM_BITS : NULL_NUM_BITS)); c.ins('!' + b); return r;
  }
  if (t.k === 'bool') { const r = c.fresh('r'); c.ins(r + ' = eq ' + val.reg + ', ' + (undef ? REPR.bool.absent : REPR.bool.null)); return r; }
  if (t.k === 'null') { const r = c.fresh('r'); c.ins(r + ' = ' + (undef ? 0 : 1)); return r; }
  if (t.k === 'undef') { const r = c.fresh('r'); c.ins(r + ' = ' + (undef ? 1 : 0)); return r; }
  if (t.k === 'date' || t.k === 'union' || t.k === 'any') { const r = c.fresh('r'); c.ins(r + ' = 0'); return r; }
  const r = c.fresh('r'); c.ins(r + ' = eq ' + val.reg + ', ' + (undef ? REPR.ptr.absent : REPR.ptr.null)); return r;
}
export function isUndefCond(c, val) {
  // returns an i1 register: 1 iff val is the undefined sentinel of its type
  // (null/undef literal kinds both answer 1 here, legacy callers rely on
  // it for ==null-style tests; absentCond distinguishes them).
  if (val.ty.k === 'null' || val.ty.k === 'undef') { const r = c.fresh('r'); c.ins(r + ' = 1'); return r; }
  return absentCond(c, val, 'undefined');
}""")

# 17. strictEq str===str: either sentinel (0 undef / 1 null) compares raw
rep("""    const slot = c.fresh('s'); c.ins(slot + ' = stack_alloc 8');
    c.ins('store ' + slot + '+0, 0 as i64');
    const lz = c.fresh('r'); c.ins(lz + ' = eq ' + l.reg + ', 0');
    const Lboth = c.newLabel('SEB'), Lchk = c.newLabel('SEC'), Le = c.newLabel('SEE');
    c.fn.br(lz, Lboth, Lchk);
    c.fn.block(Lboth);
    const rz2 = c.fresh('r'); c.ins(rz2 + ' = eq ' + r.reg + ', 0');
    c.ins('store ' + slot + '+0, ' + rz2 + ' as i64'); c.ins('!' + rz2);
    c.fn.jmp(Le);
    c.fn.block(Lchk);
    const rz = c.fresh('r'); c.ins(rz + ' = eq ' + r.reg + ', 0');""",
    """    const slot = c.fresh('s'); c.ins(slot + ' = stack_alloc 8');
    c.ins('store ' + slot + '+0, 0 as i64');
    // (repr-matrix) either side sentinel (0 undefined / 1 null): raw
    // equality decides (undefined===undefined, null===null, never a
    // present string); present/present compares contents.
    const lu = absentCond(c, l, 'undefined');
    const ln = absentCond(c, l, 'null');
    const lz = c.fresh('r'); c.ins(lz + ' = or ' + lu + ', ' + ln);
    c.ins('!' + lu); c.ins('!' + ln);
    const Lboth = c.newLabel('SEB'), Lchk = c.newLabel('SEC'), Le = c.newLabel('SEE');
    c.fn.br(lz, Lboth, Lchk);
    c.fn.block(Lboth);
    const rz2 = c.fresh('r'); c.ins(rz2 + ' = eq ' + l.reg + ', ' + r.reg);
    c.ins('store ' + slot + '+0, ' + rz2 + ' as i64'); c.ins('!' + rz2);
    c.fn.jmp(Le);
    c.fn.block(Lchk);
    const ru = absentCond(c, r, 'undefined');
    const rn = absentCond(c, r, 'null');
    const rz = c.fresh('r'); c.ins(rz + ' = or ' + ru + ', ' + rn);
    c.ins('!' + ru); c.ins('!' + rn);""")

# 18. optChainRead: num/enum/bool/str sentinel short-circuit
rep("""  if (base.ty.k === 'str' || isPtrKind(base.ty.k)) {
    // (string-slot) absent string slot (0 sentinel) is undefined:
    // ?. short-circuits instead of dereferencing the sentinel.
    // (ptr-slot) both ptr sentinels (0 undefined / 1 null) short-circuit.
    const mt0 = typeOfMember(c, e);
    const outTy0 = mt0.k === 'opt' ? mt0 : optT(mt0);
    const slot0 = c.fresh('s'); c.ins(slot0 + ' = stack_alloc 8');
    const pslot0 = c.fresh('s'); c.ins(pslot0 + ' = stack_alloc 8');
    let isZero;
    if (isPtrKind(base.ty.k)) {
      const a = c.fresh('r'); c.ins(a + ' = eq ' + base.reg + ', 0');
      const b = c.fresh('r'); c.ins(b + ' = eq ' + base.reg + ', 1');
      const az = c.fresh('r'); c.ins(az + ' = zext ' + a + ' as i64'); c.ins('!' + a);
      const bz = c.fresh('r'); c.ins(bz + ' = zext ' + b + ' as i64'); c.ins('!' + b);
      const o = c.fresh('r'); c.ins(o + ' = or ' + az + ', ' + bz);
      c.ins('!' + az); c.ins('!' + bz);
      isZero = c.fresh('r'); c.ins(isZero + ' = ne ' + o + ', 0'); c.ins('!' + o);
    } else {
      isZero = c.fresh('r'); c.ins(isZero + ' = eq ' + base.reg + ', 0');
    }""",
    """  if (base.ty.k === 'str' || isPtrKind(base.ty.k) || base.ty.k === 'num' ||
      base.ty.k === 'enum' || base.ty.k === 'bool') {
    // (string-slot) absent string slot (0 sentinel) is undefined:
    // ?. short-circuits instead of dereferencing the sentinel.
    // (ptr-slot) both ptr sentinels (0 undefined / 1 null) short-circuit.
    // (repr-matrix) num/bool/str null sentinel likewise short-circuits.
    const mt0 = typeOfMember(c, e);
    const outTy0 = mt0.k === 'opt' ? mt0 : optT(mt0);
    const slot0 = c.fresh('s'); c.ins(slot0 + ' = stack_alloc 8');
    const pslot0 = c.fresh('s'); c.ins(pslot0 + ' = stack_alloc 8');
    const ua = absentCond(c, base, 'undefined');
    const na = absentCond(c, base, 'null');
    const isZero = c.fresh('r'); c.ins(isZero + ' = or ' + ua + ', ' + na);
    c.ins('!' + ua); c.ins('!' + na);""")

# 19. genMemberCall: x?.method() on scalar/str/ptr slot short-circuits
rep("""export function genMemberCall(c, e) {
  const callee = e.callee;
  const mn = memberName(callee);
  const obj = callee.object;""",
    """export function genMemberCall(c, e) {
  const callee = e.callee;
  const mn = memberName(callee);
  const obj = callee.object;
  // (repr-matrix) x?.method() on a scalar/str/ptr slot: absent
  // sentinel (either kind) short-circuits to undefined instead of
  // dispatching the method on the sentinel. Identifier receiver only
  // (present path re-dispatches the plain call); other receivers keep
  // the previous behaviour (registered).
  if (callee.optional && obj.type === 'Identifier') {
    const base0 = genExpr(c, obj);
    if (['num', 'enum', 'bool', 'str'].includes(base0.ty.k) || isPtrKind(base0.ty.k)) {
      const mt0 = typeOfExpr(c, e);
      const outTy0 = mt0.k === 'opt' ? mt0 : optT(mt0);
      const slot0 = c.fresh('s'); c.ins(slot0 + ' = stack_alloc 8');
      const pslot0 = c.fresh('s'); c.ins(pslot0 + ' = stack_alloc 8');
      const ua = absentCond(c, base0, 'undefined');
      const na = absentCond(c, base0, 'null');
      const isAbs = c.fresh('r'); c.ins(isAbs + ' = or ' + ua + ', ' + na);
      c.ins('!' + ua); c.ins('!' + na);
      const Lz = c.newLabel('OMCZ'), Lnz = c.newLabel('OMCNZ'), Le = c.newLabel('OMCE');
      c.fn.br(isAbs, Lz, Lnz);
      c.fn.block(Lz);
      c.dropV(base0);
      c.ins('store ' + pslot0 + '+0, 0 as i64');
      c.fn.jmp(Le);
      c.fn.block(Lnz);
      c.dropV(base0);
      let v0 = genMemberCall(c, { ...e, callee: { ...callee, optional: false } });
      v0 = c.coerce(v0, outTy0);
      c.ins('store ' + slot0 + '+0, ' + v0.reg + ' as ' + saTyVal(outTy0));
      c.ins('!' + v0.reg);
      c.ins('store ' + pslot0 + '+0, ' + (v0.present || '1') + ' as i64');
      if (v0.present) c.ins('!' + v0.present);
      c.fn.jmp(Le);
      c.fn.block(Le);
      const out0 = { reg: c.fresh('r'), ty: outTy0 };
      c.ins(out0.reg + ' = load ' + slot0 + '+0 as ' + saTyVal(outTy0));
      out0.present = c.fresh('r');
      c.ins(out0.present + ' = load ' + pslot0 + '+0 as i64');
      return out0;
    }
    c.dropV(base0);
  }""")

open(path, 'w').write(src)
print(f'apply_fix ok: {len(orig.splitlines())} -> {len(src.splitlines())} lines')
