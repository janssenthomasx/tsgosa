# Array aliases with a proven local scope

```sh
TSSLA_TOOLS=/absolute/path/to/parser-tools SA_BIN=/absolute/path/to/sa \
  node --test tssla/tests/local-array-alias/run.mjs
```

The regression suite compares the raw stdout and stderr of the Node
TypeScript source and the executable built through `translate.mjs` and
`sa build-exe`. Set `TSA_TRANSLATOR` to another checkout's
`tssla/translate.mjs` to run the same source against a baseline.

Arrays still use the existing pointer to a length/capacity/element buffer.
Growth may replace that pointer. A named function can now share one local
slot for a non-escaping alias group: a direct function-body `const` initialized
with a dense numeric array literal (typed `number[]` or inferred), a dense
literal array explicitly typed `boolean[]`, or a dense literal array explicitly
typed `string[]`, followed by direct matching `const` aliases in that function
body. This makes growth
visible through either binding, including transitive aliases, without
changing the array layout, function signatures, or the boxed value ABI.

The compiler uses this path only with simple local uses it can prove. Covered
operations are length and literal-index reads, index writes with a literal
of the element type, strict comparisons of identifiers, and direct `push`, `unshift`, and
`splice` calls with literal operands. The element type must match the payload
and `splice` still takes numeric positions. The suite also checks in-place
writes, unrelated arrays, mutable rebinding, no-growth parameter calls, and
the existing one-way field rule and detached-field guard.

Function-local captures, fields, argument/return flow, mutable aliases,
ambiguous same-spelled bindings, other array element kinds, dynamic indices
and argument expressions do not enter this lowering. They retain the previous behavior, including
known stale aliases after a reallocation. This is not a general fix for
array identity across storage or call boundaries.

The module-top case is intentionally narrower. Only a single-file entry
consisting of numeric literal-array `const` declarations, aliases of
earlier declarations, and simple array observations/mutations can use it.
A bare `export {}` marker is fine. The supported operations are literal
numeric `push` arguments, literal nonnegative index writes of numbers, and
`console.log` of simple scalars, length/element reads, or strict comparisons
of the known identifiers. A literal-only `push` result can also be logged.
Any other statement or use disables this path for the whole entry.

All runtime module cells still initialize in declaration order. Only later
alias reads and growth in that entry's synthetic main use the source's cell.
Imports or real exports, arbitrary calls, functions and closures, fields,
or using an array as an argument do not take this path. This leaves module
linkage and opaque or escaping uses on their existing lowering.
