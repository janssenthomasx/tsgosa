// tssla/repr.mjs -- representation table for slot absent/null encodings.
// Machine-readable form of MATRIX-GAPS.md section 1 (baseline main
// d81b9c01). Consumers should converge on isAbsent/materializeAbsent
// instead of open-coding sentinel tests per slot kind.
//
// Encoding summary:
//   num/enum : f64, absent = quiet NaN payload 1 (UNDEF_NUM_BITS),
//              null has no encoding (coerces to 0.0 / sentinel)
//   bool     : i64, absent = -1, null coerces to 0 (= false, registered)
//   str      : ptr, absent = 0, null = literal 'null' (registered)
//   ptr kinds: ptr, absent = 0, null = 1
//   opt      : 16B [payload, present i64 @+8], present 1/0/2 =
//              value / undefined-absent / null-absent
//   any      : ptr to [tag i64 @+0, payload], tag 3 = null, 4 = undefined,
//              reg 0 = legacy absent sentinel
//   union    : ptr to [member tag i64 @+0, payload]; absent/null without
//              a matching member is a payload sentinel under a member tag
//              (unknown cells in the matrix, pending differential probes)
//   date     : not yet inventoried (absent TRAP registered)

export const PTR_KINDS = ['arr', 'obj', 'cls', 'fn', 'dict', 'set', 'tup', 'sym'];

export const REPR = {
  num:  { width: 8, absent: 'undef-nan', null: 'coerce-0', present: null },
  enum: { width: 8, absent: 'undef-nan', null: 'coerce-0', present: null },
  bool: { width: 8, absent: -1, null: 'coerce-0', present: null },
  str:  { width: 8, absent: 0, null: "literal-'null'", present: null },
  ptr:  { width: 8, absent: 0, null: 1, present: null },
  opt:  { width: 16, absent: 'present=0', null: 'present=2', present: { offset: 8, width: 8, tristate: [1, 0, 2] } },
  any:  { width: 8, absent: 'tag4|reg0', null: 'tag3', present: { offset: 0, width: 8, field: 'tag' } },
  union:{ width: 8, absent: 'payload-sentinel', null: 'payload-sentinel', present: { offset: 0, width: 8, field: 'member-tag' } },
  date: { width: null, absent: 'unknown', null: 'unknown', present: null },
};

export function slotClass(kind) {
  if (PTR_KINDS.includes(kind)) return 'ptr';
  return REPR[kind] ? kind : null;
}

// isAbsent(kind, probe) -> 'undefined' | 'null' | null (present).
// probe is the already-loaded discriminator for the slot:
//   num/enum: f64 value; bool/str/ptr: i64 register value;
//   opt: present word; any: tag (or 0 for legacy reg-0 sentinel,
//   pass tag=null with regZero=true); union/date: not yet decidable
//   from the discriminator alone -> returns undefined (unknown cell).
export function isAbsent(kind, probe, opts = {}) {
  const cls = slotClass(kind);
  switch (cls) {
    case 'num': case 'enum': {
      if (!Number.isNaN(probe)) return null;
      const bits = new DataView(new ArrayBuffer(8));
      bits.setFloat64(0, probe);
      return bits.getBigUint64(0) === 0x7ff8000000000001n ? 'undefined' : null;
    }
    case 'bool': return probe === -1 ? 'undefined' : null;
    case 'str': return probe === 0 ? 'undefined' : null;
    case 'ptr':
      if (probe === 0) return 'undefined';
      if (probe === 1) return 'null';
      return null;
    case 'opt':
      if (probe === 0) return 'undefined';
      if (probe === 2) return 'null';
      return null;
    case 'any':
      if (opts.regZero) return 'undefined';
      if (probe === 4) return 'undefined';
      if (probe === 3) return 'null';
      return null;
    default:
      return undefined; // union/date: unknown, differential probe first
  }
}

// materializeAbsent(kind, absentKind) -> descriptor of what a producer
// must emit for an absent value entering a slot of this kind. The
// translator maps the descriptor to its own emission helpers
// (undefSentinel/nullSentinel/boxAny/present store).
export function materializeAbsent(kind, absentKind) {
  const cls = slotClass(kind);
  const undef = absentKind === 'undefined';
  switch (cls) {
    case 'num': case 'enum':
      return undef ? { emit: 'undefSentinel' } : { emit: 'const-f64', value: 0.0 };
    case 'bool':
      return undef ? { emit: 'const-i64', value: -1 } : { emit: 'const-i64', value: 0 };
    case 'str':
      return undef ? { emit: 'const-i64', value: 0 } : { emit: 'litStr', value: 'null' };
    case 'ptr':
      return { emit: 'const-i64', value: undef ? 0 : 1 };
    case 'opt':
      return { emit: 'present-store', present: undef ? 0 : 2, payload: 'inner-sentinel' };
    case 'any':
      return { emit: 'boxAny', tag: undef ? 4 : 3 };
    default:
      return { emit: 'unknown' }; // union/date pending probes
  }
}
