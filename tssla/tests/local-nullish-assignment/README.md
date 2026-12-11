# Local scalar nullish assignment

In a named function declaration, ordinary let bindings and plain parameters
with existing number, boolean, or string slots (including their nullable
forms) can use value ??= fallback. Only null and undefined select the
right side. Values such as zero, false, the empty string, and ordinary NaN are
not absent. The expression returns the value selected; the RHS is evaluated
once only when needed. A throwing RHS does not store a new value.

This profile requires a normal mutable local slot with a proven representation.
See the separate [direct local field profile](../direct-field-logical-assignment/README.md)
for bounded field assignments. This profile does not add index assignments, module/global storage, var,
captured bindings, narrowed shadow slots, or const. The same bounded scope
also supports [truthy logical assignments](../local-truthy-assignments/README.md).
A let without an initializer is covered when its
optional slot can represent the initial undefined. An RHS must use the
matching scalar carrier. No shared ABI, runtime, or array/object layout has
changed. This does not change ordinary nullish coalescing.

The numeric fixture checks signed zero via reciprocal, using an arithmetic
negative-zero producer to isolate assignment. See the [numeric negation
profile](../numeric-negation/README.md) for unary minus itself.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/local-nullish-assignment/run.mjs

The lanes are TypeScript strict, Node erase-only, and TSA → SA check → native
build → actual execution. Native exit and raw streams are compared to Node.
Set TSA_TRANSLATOR to another translator to reproduce the baseline.
