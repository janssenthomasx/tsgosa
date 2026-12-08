// map-tsrs-type.mjs — TypeJson -> `ty` mapping (TSSLA phase 2, P2-3).
//
// Single recursive `mapTsrsType`, per RESULT-TSSLA-PHASE1-STEP4-TYPE-MAPPING.md.
// `ty` constructors, `typeKey` and `mergeObjTypes` are copied VERBATIM from the
// frozen translator (tssla-census head 54060b356, translate.mjs sha 1c11a840...,
// 18,262 lines). Union/intersection rules are verbatim from resolveTypeNode
// (:308-317 / :318-322). `Date` is special-cased. Unmappable input throws
// UNSUPPORTED_MAPPED_TYPE (never a silent ANY); multi-member mapped types
// resolve through tsrs to plain objects, so the frozen translator's silent
// ANY there does not arise here. BigInt throws UNSUPPORTED_BIGINT (6-1b).
//
// ctx: { isClass(name), isEnum(name), isInterface(name) } — declaration
// knowledge the mapper cannot get from TypeJson alone (a class instance and an
// interface are structurally identical in TypeJson: flags Object + symbol +
// properties). The P2-3 harness builds ctx per file from the frozen
// translator's own declaration tables. Without ctx, named object types map
// structurally to objT.
//
// TypeJson shape (P2-2): { flags, symbol, literalValue, typeArgs, properties,
// callSignatures, error? }. Symbols starting with \x7f are tsrs-internal
// ("\x7ftype", "\x7fobject", "\x7f@name@<id>") and carry no usable name.
// A node carrying `error` (CYCLE / DEPTH_LIMIT / NODE_BUDGET) is still usable
// when every slot the mapping needs is present; it throws only when a needed
// slot is missing (e.g. an Array whose typeArgs were truncated away).

// ---------------- `ty` constructors (verbatim from frozen translate.mjs:33-47) ----------------
export const NUM = { k: 'num' }, STR = { k: 'str' }, BOOL = { k: 'bool' },
  VOID = { k: 'void' }, NULLT = { k: 'null' }, UNDEF = { k: 'undef' },
  ANY = { k: 'any' }, SYM = { k: 'sym' };
export const arrT = (elem) => ({ k: 'arr', elem });
export const tupT = (elems) => ({ k: 'tup', elems });
export const objT = (fields, lits) => ({ k: 'obj', fields: fields.map(f => f && f.ty && f.ty.k === 'opt' ? { ...f, ty: f.ty.inner, opt: true } : f), lits: lits || null }); // fields: [{name,ty,opt,symId}]; lits: {field: literalValue} for discriminant narrowing
export function fieldInner(f) { return f.ty && f.ty.k === 'opt' ? f.ty.inner : f.ty; }
export function fieldIsOpt(f) { return !!(f.opt || (f.ty && f.ty.k === 'opt')); }
export const litT = (base, value) => ({ k: 'lit', base, value }); // literal type: base is STR/NUM/BOOL
export const clsT = (name, targs) => ({ k: 'cls', name, targs: targs || null });
export const fnT = (params, ret) => ({ k: 'fn', params, ret }); // params: [{name,ty,opt,def,rest}]
export const unionT = (opts) => ({ k: 'union', opts });
export const enumT = (name) => ({ k: 'enum', name });
export const tpT = (name) => ({ k: 'tp', name });
export const optT = (inner) => ({ k: 'opt', inner });

// ---------------- typeKey + mergeObjTypes (verbatim from frozen translate.mjs) ----------------
export function typeKey(t, seen) {
  if (!t) return 'void';
  if (typeof t === 'object') {
    seen = (seen instanceof Set) ? seen : new Set();
    if (seen.has(t)) return '↺';
    seen.add(t);
    const r = typeKeyInner(t, seen);
    seen.delete(t);
    return r;
  }
  return String(t);
}
function typeKeyInner(t, seen) {
  switch (t.k) {
    case 'arr': return 'arr<' + typeKey(t.elem, seen) + '>';
    case 'tup': return 'tup<' + t.elems.map(e => typeKey(e, seen)).join(',') + '>';
    case 'obj': return 'obj<' + t.fields.map(f => (f.symId != null ? '#' + f.symId : f.name) + (f.opt ? '?' : '') + ':' + typeKey(f.ty, seen)).join(',') + '>' + (t.lits ? '|L' + Object.keys(t.lits).sort().map(k => k + '=' + JSON.stringify(t.lits[k])).join(',') : '');
    case 'cls': return 'cls<' + t.name + (t.targs ? '<' + t.targs.map(x => typeKey(x, seen)).join(',') + '>' : '') + '>';
    case 'fn': return 'fn<' + t.params.map(p => typeKey(p.ty, seen)).join(',') + '->' + typeKey(t.ret, seen) + '>';
    case 'union': return 'union<' + t.opts.map(o => typeKey(o, seen)).join('|') + '>';
    case 'enum': return 'enum<' + t.name + '>';
    case 'opt': return 'opt<' + typeKey(t.inner, seen) + '>';
    case 'tp': return 'tp<' + t.name + '>';
    case 'lit': return 'lit<' + t.base.k + ':' + JSON.stringify(t.value) + '>';
    case 'obj2': return 'obj';
    default: return t.k;
  }
}
export function mergeObjTypes(objs) {
  const fields = [];
  const seen = new Map();
  for (const o of objs) for (const f of o.fields) {
    if (f.symId != null) { fields.push(f); continue; }
    if (seen.has(f.name)) {
      const ex = fields[seen.get(f.name)];
      if (typeKey(ex.ty) !== typeKey(f.ty)) ex.ty = ANY;
    } else { seen.set(f.name, fields.length); fields.push({ ...f }); }
  }
  // fields not present in every obj become optional
  for (const f of fields) {
    if (f.symId != null) continue;
    if (!objs.every(o => o.fields.some(g => g.name === f.name))) f.opt = true;
  }
  const lits = {};
  for (const o of objs) if (o.lits) for (const k of Object.keys(o.lits)) {
    if (lits[k] === undefined) lits[k] = o.lits[k];
    else if (lits[k] !== o.lits[k]) delete lits[k];
  }
  return objT(fields, Object.keys(lits).length ? lits : null);
}

// ---------------- canonTy + widenTy (comparison helpers) ----------------
// canonTy: cycle-safe canonical string of a `ty`, skipping `def` (AST node,
// not a type component) and `kind` (literalShape metadata). IDENTICAL to the
// recorder's __canonTy in the instrumented translator — the two must agree
// byte for byte, or frozen-vs-mapped comparison is meaningless.
// widenTy: litT -> its base, recursively (a fresh, cycle-preserving copy).
// The frozen translator's `coerce` widens litT at use sites, so the widened
// canon is the form the two sides are expected to agree on for literal-typed
// values.
export function canonTy(t) {
  const seen = new Set();
  const rec = (x) => {
    if (x === null || x === undefined) return 'null';
    const tt = typeof x;
    if (tt === 'number' || tt === 'boolean' || tt === 'string') return JSON.stringify(x);
    if (tt === 'bigint') return String(x) + 'n';
    if (tt !== 'object') return JSON.stringify(String(x));
    if (seen.has(x)) return '↺';
    seen.add(x);
    let out;
    if (Array.isArray(x)) out = '[' + x.map(rec).join(',') + ']';
    else {
      const keys = Object.keys(x).filter(k => k !== 'def' && k !== 'kind').sort();
      out = '{' + keys.map(k => JSON.stringify(k) + ':' + rec(x[k])).join(',') + '}';
    }
    seen.delete(x);
    return out;
  };
  try { return rec(t); } catch (e) { try { return typeKey(t); } catch (e2) { return '?'; } }
}
// normalizeTy: widen litT -> base, then normalize unions (dedupe identical
// constituents by canon, collapse a single-constituent union to itself).
// union<T,T> and union<T> denote the same type as T. The frozen translator's
// mergeTypes never produces duplicate-constituent unions (verified 2026-12-01:
// 0 of 6,523 recorded frozen canons), so normalizing the mapped side only is
// sound for the widened comparison. Mapped tys are finite trees (TypeJson has
// no cycles), so no cycle guard is needed here beyond the shared-structure map.
export function normalizeTy(t) {
  const w = widenTy(t);
  const seen = new Map();
  const rec = (x) => {
    if (!x || typeof x !== 'object') return x;
    if (seen.has(x)) return seen.get(x);
    let out;
    if (Array.isArray(x)) { out = []; seen.set(x, out); for (const v of x) out.push(rec(v)); return out; }
    if (x.k === 'union') {
      const opts = [];
      const keys = new Set();
      for (const o of x.opts || []) {
        const ro = rec(o);
        const k = canonTy(ro);
        if (!keys.has(k)) { keys.add(k); opts.push(ro); }
      }
      out = opts.length === 1 ? opts[0] : { ...x, opts };
      seen.set(x, out);
      return out;
    }
    out = {}; seen.set(x, out);
    for (const k of Object.keys(x)) { if (k === 'def' || k === 'kind') continue; out[k] = rec(x[k]); }
    return out;
  };
  try { return rec(w); } catch (e) { return w; }
}

export function widenTy(t) {
  const seen = new Map();
  const rec = (x) => {
    if (!x || typeof x !== 'object') return x;
    if (seen.has(x)) return seen.get(x);
    if (x.k === 'lit') return rec(x.base);
    let out;
    if (Array.isArray(x)) { out = []; seen.set(x, out); for (const v of x) out.push(rec(v)); }
    else { out = {}; seen.set(x, out); for (const k of Object.keys(x)) { if (k === 'def' || k === 'kind') continue; out[k] = rec(x[k]); } }
    return out;
  };
  try { return rec(t); } catch (e) { return t; }
}

// ---------------- errors ----------------
export class UnsupportedMappedType extends Error {
  constructor(detail) { super('UNSUPPORTED_MAPPED_TYPE' + (detail ? ': ' + detail : '')); this.code = 'UNSUPPORTED_MAPPED_TYPE'; this.detail = detail || ''; }
}
export class UnsupportedBigInt extends Error {
  constructor(detail) { super('UNSUPPORTED_BIGINT' + (detail ? ': ' + detail : '')); this.code = 'UNSUPPORTED_BIGINT'; this.detail = detail || ''; }
}
export class UnsupportedRecursiveType extends Error {
  constructor(detail) { super('UNSUPPORTED_RECURSIVE_TYPE' + (detail ? ': ' + detail : '')); this.code = 'UNSUPPORTED_RECURSIVE_TYPE'; this.detail = detail || ''; }
}
function unmapped(detail) { return new UnsupportedMappedType(detail); }
const noCtx = { isClass: () => false, isEnum: () => false, isInterface: () => false };
function has(tj, f) { return (tj.flags || []).includes(f); }
// A tsrs-internal symbol carries no usable name ("\x7ftype", "\x7fobject",
// "\x7ffunction", "fn" is a function value's own name, not a type name).
function cleanSymbol(tj) {
  const s = tj.symbol;
  if (!s || typeof s !== 'string') return null;
  if (s.startsWith('\x7f')) return null;
  return s;
}
function numVal(v) {
  if (typeof v === 'number') return v;
  const n = Number(v);
  if (Number.isNaN(n)) throw unmapped('non-numeric number literal ' + JSON.stringify(v));
  return n;
}

// ---------------- the mapping (single recursive function + small helpers) ----------------
export function mapTsrsType(tj, ctx) {
  ctx = ctx || noCtx;
  if (!tj || typeof tj !== 'object') throw unmapped('not a TypeJson object');
  const flags = tj.flags || [];
  if (!Array.isArray(flags)) throw unmapped('flags not an array');

  // Singleton / primitive flags. Order: the most specific first; Union and
  // Intersection are handled after the literal/enum cases so their
  // constituents go through the same dispatch (incl. the boolean collapse).
  if (has(tj, 'Any')) return ANY;
  // (P2-5 remediation, M5) Preserve the `unknown` distinction on the mapped
  // type (fresh object, never the shared ANY const): an uninstantiated type
  // parameter renders as `unknown` in tsrs, where the frozen keeps `tp` --
  // and the print path must reject it exactly as it rejects `tp`. Every
  // other consumer keys on `.k` only (typeKey / coerce / saTy), so no other
  // behavior changes. A plain `any` (flags `Any`) has no flag and is
  // unaffected.
  if (has(tj, 'Unknown')) return { k: 'any', unknown: true };
  if (has(tj, 'Never')) return VOID; // frozen TSNeverKeyword -> VOID
  if (has(tj, 'BigInt') || has(tj, 'BigIntLiteral')) throw new UnsupportedBigInt('bigint type (6-1b)');
  if (has(tj, 'NumberLiteral')) return litT(NUM, numVal(tj.literalValue));
  if (has(tj, 'StringLiteral')) return litT(STR, tj.literalValue);
  if (has(tj, 'BooleanLiteral')) return litT(BOOL, tj.literalValue);
  if (has(tj, 'EnumLiteral') && !has(tj, 'Union')) {
    // An enum MEMBER literal: symbol is the MEMBER name, not the enum name,
    // so per step-4 the enumT form is unavailable and this degrades to litT
    // (which `coerce` widens; the frozen typeOfMember gives NUM here).
    // NOTE: a single-member enum TYPE is indistinguishable from its member
    // literal in TypeJson (same flags/symbol/value) and maps the same way.
    if (has(tj, 'NumberLiteral')) return litT(NUM, numVal(tj.literalValue));
    if (has(tj, 'StringLiteral')) return litT(STR, tj.literalValue);
    if (has(tj, 'BooleanLiteral')) return litT(BOOL, tj.literalValue);
    throw unmapped('enum literal without a literal value');
  }
  if (has(tj, 'EnumLiteral') && has(tj, 'Union')) {
    // The enum TYPE itself (a union of its member literals); symbol is the
    // enum name. Unknown enums fall through to the plain union rules.
    const sym = cleanSymbol(tj);
    if (sym && ctx.isEnum(sym)) return enumT(sym);
    return mapUnion(tj, ctx);
  }
  if (has(tj, 'Enum')) {
    const sym = cleanSymbol(tj);
    if (sym && ctx.isEnum(sym)) return enumT(sym);
    throw unmapped('enum type without union members');
  }
  if (has(tj, 'TypeParameter')) {
    const sym = cleanSymbol(tj);
    if (!sym) throw unmapped('type parameter without a name');
    // `this` serializes as a TypeParameter whose symbol is the class name.
    if (ctx.isClass(sym)) return clsT(sym);
    return tpT(sym);
  }
  if (has(tj, 'Union')) return mapUnion(tj, ctx);
  if (has(tj, 'Intersection')) return mapIntersection(tj, ctx);
  if (has(tj, 'Number')) return NUM;
  if (has(tj, 'String')) return STR;
  if (has(tj, 'Boolean')) return BOOL;
  if (has(tj, 'Void')) return VOID;
  if (has(tj, 'Undefined')) return UNDEF;
  if (has(tj, 'Null')) return NULLT;
  if (has(tj, 'ESSymbol') || has(tj, 'UniqueESSymbol')) return SYM;
  if (has(tj, 'NonPrimitive')) return ANY; // the `object` keyword type (flags [NonPrimitive] only)
  if (has(tj, 'TemplateLiteral') || has(tj, 'StringMapping')) return STR; // frozen TSTemplateLiteralType -> STR
  if (has(tj, 'Index') || has(tj, 'IndexedAccess') || has(tj, 'Conditional') || has(tj, 'Substitution')) {
    throw unmapped('unresolved indexed-access/conditional type (flags: ' + flags.join(',') + ')');
  }
  if (has(tj, 'Object')) return mapObject(tj, ctx);
  throw unmapped('unknown flags: ' + flags.join(','));
}

// Union rules, verbatim from frozen resolveTypeNode:308-317, applied to the
// MAPPED constituents. One addition: a {false,true} BooleanLiteral pair is
// the `boolean` type (tsrs: flags ["Boolean","Union"]) and collapses to BOOL
// before the optT / merge / unionT folding, matching the frozen annotation
// path (TSBooleanKeyword -> BOOL).
function mapUnion(tj, ctx) {
  const tas = tj.typeArgs || [];
  if (!tas.length) {
    // A `boolean` union whose constituents were cut off by the bridge budget
    // (a wide param's expansion eats the 2000 nodes before the return type
    // serializes): flags ["Boolean","Union"] ARE the boolean type — its only
    // constituents are the false/true BooleanLiterals — so the flags alone
    // determine it. Any other empty union is genuinely unrecoverable.
    if ((tj.flags || []).includes('Boolean')) return BOOL;
    // (recgen) A CYCLE-truncated union is a recursive-type reference whose
    // constituents were cut off (e.g. the `next` member of a recursive alias,
    // read through `this.head` in a linked-list walk): report it as a
    // recursive-type truncation, not a generic unmappable type, so the
    // translator's recursive-alias fallback fires.
    if (tj.error === 'CYCLE') throw new UnsupportedRecursiveType('recursive type reference truncated (CYCLE)');
    throw unmapped('union without constituents (truncated?)');
  }
  let opts = [];
  for (const c of tas) {
    const r = mapTsrsType(c, ctx);
    if (r.k === 'union') opts.push(...r.opts);
    else if (r.k !== 'void') opts.push(r);
  }
  const hasF = opts.some(o => o.k === 'lit' && o.base.k === 'bool' && o.value === false);
  const hasT = opts.some(o => o.k === 'lit' && o.base.k === 'bool' && o.value === true);
  if (hasF && hasT) {
    // Replace the pair in place (at the first boolean literal's position)
    // so constituent order is preserved (frozen union keeps source order).
    const at = opts.findIndex(o => o.k === 'lit' && o.base.k === 'bool');
    opts = [...opts.slice(0, at), BOOL, ...opts.slice(at).filter(o => !(o.k === 'lit' && o.base.k === 'bool'))];
  }
  const nonNull = opts.filter(o => o.k !== 'null' && o.k !== 'undef');
  if (nonNull.length === 0) return opts[0] || UNDEF;
  if (nonNull.length === 1 && opts.length > 1) return optT(nonNull[0]);
  if (opts.every(o => o.k === 'obj')) return mergeObjTypes(opts);
  if (opts.length === 1) return opts[0];
  return unionT(opts);
}

// Intersection rules, verbatim from frozen resolveTypeNode:318-322.
function mapIntersection(tj, ctx) {
  const tas = tj.typeArgs || [];
  if (!tas.length) {
    // (recgen) Same CYCLE rule as mapUnion: a CYCLE-truncated intersection is
    // a recursive-type truncation.
    if (tj.error === 'CYCLE') throw new UnsupportedRecursiveType('recursive type reference truncated (CYCLE)');
    throw unmapped('intersection without constituents (truncated?)');
  }
  const parts = tas.map(c => mapTsrsType(c, ctx));
  const objs = parts.filter(p => p.k === 'obj');
  if (objs.length === parts.length) return mergeObjTypes(objs);
  return parts.find(p => p.k !== 'any') || ANY;
}

// A call signature -> fnT. Drops the `this` parameter (frozen fnT params
// never include it); optional params mirror paramFromNode after (cxxx): the
// declared type wraps as optT so the present ABI activates at call sites
// (sentinelArg/coerceArg/carriedSig key on ty.k === 'opt'). Unwrapping to
// the inner type here (the pre-cxxx mirror) left bridge-typed dispatch (x4:
// interface receiver) passing a bare sentinel with no present argument
// against an impl expecting (payload, present) -- segfault. Rest params
// follow paramFromNode (non-array rest wraps in arrT, tp rest sets
// restArr). `def` is not in TypeJson and is always null here.
function mapFnSig(sig, ctx) {
  if (!sig || !Array.isArray(sig.params) || !sig.returnType) throw unmapped('call signature without params/returnType');
  const params = [];
  for (const p of sig.params) {
    if (p.name === 'this') continue;
    let ty = mapTsrsType(p.type, ctx);
    let restArr = false;
    if (p.rest && ty.k !== 'arr') {
      if (ty.k === 'tp') restArr = true; // annotation IS the array type (e.g. ...items: T)
      else ty = arrT(ty);
    }
    if (p.optional && !p.rest && ty.k !== 'opt' && ty.k !== 'any') ty = optT(ty); // (x4) mirror paramFromNode opt wrap
    params.push({ name: p.name, ty, opt: !!p.optional, def: null, rest: !!p.rest, restArr });
  }
  return fnT(params, mapTsrsType(sig.returnType, ctx));
}

// Object fields, mirroring frozen objFromTypeLiteral / literalShape: a
// literal-typed field becomes its base type plus a `lits` entry (the
// discriminant info the frozen translator keeps); well-known-symbol
// properties ("\x7f@name@<id>", session-varying suffix) become
// {name: null, symId: "@name"} fields (the translator's symbol-field shape;
// the numeric symId is translator-side and not in TypeJson).
function mapObjFields(tj, ctx) {
  const fields = [];
  const lits = {};
  for (const p of tj.properties || []) {
    const ty = mapTsrsType(p.type, ctx);
    const m = /^\x7f@(.+)@\d+$/.exec(p.name);
    if (m) { fields.push({ name: null, symId: '@' + m[1], ty, opt: !!p.optional }); continue; }
    if (ty.k === 'lit') { lits[p.name] = ty.value; fields.push({ name: p.name, ty: ty.base, opt: !!p.optional }); }
    else fields.push({ name: p.name, ty, opt: !!p.optional });
  }
  return { fields, lits: Object.keys(lits).length ? lits : null };
}

// Tuple detection: symbol null + a `length` property + (type arguments, or a
// NumberLiteral length — the empty tuple has no typeArgs but length 0). The
// length property of a rest tuple is `number`, so the typeArgs leg is needed
// for that case; an anonymous object with a `number` length and no typeArgs
// is not a tuple.
function isTuple(tj) {
  const props = tj.properties || [];
  const len = props.find(p => p.name === 'length');
  if (!len) return false;
  if ((tj.typeArgs || []).length > 0) return true;
  const lf = (len.type && len.type.flags) || [];
  return lf.includes('NumberLiteral');
}

function mapObject(tj, ctx) {
  const sym = cleanSymbol(tj);
  // Callable types: call signatures decide. A declared interface with call
  // signatures is an objT with a __call field (frozen objFromTypeLiteral);
  // anything else callable is a plain fnT (frozen TSFunctionType).
  if (tj.callSignatures && tj.callSignatures.length) {
    if (sym && ctx.isInterface(sym)) {
      const { fields, lits } = mapObjFields(tj, ctx);
      fields.push({ name: '__call', ty: mapFnSig(tj.callSignatures[0], ctx), opt: false });
      return objT(fields, lits);
    }
    return mapFnSig(tj.callSignatures[0], ctx);
  }
  if (sym === 'Array' || sym === 'ReadonlyArray') {
    if (!tj.typeArgs || !tj.typeArgs.length) throw unmapped('array without element type (truncated?)');
    // (P2-5 remediation, M4) An array whose element type is Never is an
    // EMPTY array literal with no elements yet (tsrs: `never[]`): the
    // element type is unknowable, not void -- the frozen types `[]` as
    // `any[]` (evolving array). Only the ARRAY-ELEMENT position changes;
    // a bare `never` still maps to VOID (step-4 rule, e.g. a function
    // returning never).
    const __e0 = tj.typeArgs[0];
    if (__e0 && Array.isArray(__e0.flags) && __e0.flags.length === 1 && __e0.flags[0] === 'Never') return arrT(ANY);
    return arrT(mapTsrsType(tj.typeArgs[0], ctx));
  }
  // Frozen resolveTypeRef unwraps Promise<T> -> T.
  if (sym === 'Promise') {
    if (!tj.typeArgs || !tj.typeArgs.length) return VOID;
    return mapTsrsType(tj.typeArgs[0], ctx);
  }
  if (sym === 'Date') return { k: 'date' }; // frozen resolveTypeNode:517 / NewExpression Date
  if (sym && ctx.isClass(sym)) {
    const targs = (tj.typeArgs || []).map(c => mapTsrsType(c, ctx));
    return clsT(sym, targs.length ? targs : null);
  }
  // (P2-5 remediation, M2) A CYCLE-truncated node is a genuine recursive
  // reference to the type being serialized: its symbol IS the type, so map
  // it BY NAME instead of expanding it (the frozen translator resolves the
  // same annotation to a nominal clsT without expansion). Only CYCLE
  // truncation qualifies: NODE_BUDGET / DEPTH_LIMIT starvation is
  // information loss and still throws below. (The class branch above
  // already covers known classes; this covers the class currently being
  // registered, whose name is not in the declaration tables yet.)
  if (tj.error === 'CYCLE' && sym && (!tj.properties || !tj.properties.length)) {
    const targs = (tj.typeArgs || []).map(c => mapTsrsType(c, ctx));
    return clsT(sym, targs.length ? targs : null);
  }
  // (P2-5 remediation, M7) A node whose symbol names a class declared in
  // this file (ctx.classNames, the loadFile pre-scan) but not yet registered
  // (isClass false: the class is declared LATER in the file, e.g. Edge
  // after kruskal) is a FORWARD class reference: the frozen's resolveTypeRef
  // returns ANY for the unknown name at registration time (its registered
  // signatures carry arr<any>, and call-site coercions reject on it).
  // Mapping it structurally to objT instead silently changes every
  // downstream coercion (arr<cls> vs arr<obj> never trips the any-check, so
  // the bridge translates programs the frozen rejects, and closure bodies
  // read class fields at obj offsets +0 instead of cls offsets +8). Return
  // ANY; once the class registers, later queries resolve it to clsT (the
  // bridgeQueryType cache does not freeze registration-time results -- see
  // translate-bridge.mjs). (The CYCLE by-name rule above fires first: a
  // recursive reference maps by name even during registration.)
  if (sym && ctx.classNames && ctx.classNames.has(sym) && !ctx.isClass(sym)) return ANY;
  if (!sym && isTuple(tj)) return tupT((tj.typeArgs || []).map(c => mapTsrsType(c, ctx)));
  if (sym && ctx.isEnum(sym)) return enumT(sym);
  // Structural object: interface / alias / anonymous / lib type. Properties
  // are the type; an error with no properties means the properties were
  // truncated away (budget/depth), not an empty object.
  if (tj.error && (!tj.properties || !tj.properties.length)) {
    // (P2-5 remediation, M2) A CYCLE-truncated reference with no nameable
    // symbol (e.g. a recursive generic type ALIAS, whose TypeJson symbol is
    // a tsrs-internal name) cannot be mapped by name: it is a recursive
    // type, not a mapping failure. The translator turns this into the
    // frozen's UNSUPPORTED_RECURSIVE_TYPE rejection (see resolveTypeNode).
    if (tj.error === 'CYCLE' && !sym) throw new UnsupportedRecursiveType('recursive type reference truncated (CYCLE)');
    throw unmapped('object type truncated (properties lost to ' + tj.error + ')');
  }
  const { fields, lits } = mapObjFields(tj, ctx);
  return objT(fields, lits);
}
