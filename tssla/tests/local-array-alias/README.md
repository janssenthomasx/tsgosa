# Local numeric array aliases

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
with a dense numeric array literal (typed `number[]` or inferred), followed
by direct matching `const` aliases in that function body. This makes growth
visible through either binding, including transitive aliases, without
changing the array layout, function signatures, or the boxed value ABI.

The compiler uses this path only with simple local uses it can prove. Covered
operations are length and literal-index reads, literal numeric index writes,
strict comparisons of the identifiers, and direct `push`, `unshift`, and
`splice` calls with numeric literal operands. The suite also checks in-place
writes, unrelated arrays, mutable rebinding, no-growth parameter calls, and
the existing one-way field rule and detached-field guard.

Module bindings, captures, fields, argument/return flow, mutable aliases,
ambiguous same-spelled bindings, dynamic indices and argument expressions
do not enter this lowering. They retain the previous behavior, including
known stale aliases after a reallocation. This is not a general fix for
array identity across storage or call boundaries.
