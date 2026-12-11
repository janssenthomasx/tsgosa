# Logical assignments on direct local data fields

The existing scalar rules for `??=`, `&&=`, and `||=` cover a direct
dot field or a string-literal bracket key on an uncaptured const in a
named function. That const must come from an ordinary object literal
with a known, ordered scalar data layout. The field may be a number,
boolean, string, or their existing optional forms. A missing optional
field can use its existing presence slot; the object layout does not change.

The receiver handle is loaded once and retained across RHS evaluation.
A string-literal key selects the same statically known field slot as its
dot spelling, where available, and a write invalidates any corresponding
dot-field narrowing. Only a taken and normally completed RHS writes the
field. The expression returns the selected value, not a test, and retains
the normal distinction between nullish coalescing and truthiness. Other
fields and ordinary assignment behavior are unchanged.

A transparent alias is eligible only for one unambiguous outer-block
const pair in the same named function. It must directly bind the already
proven literal-root const and have the identical ordered scalar/presence
layout. Every use of the two names must preserve ownership in the function
by using only static field access or strict identity comparisons (apart
from the alias initializer). The compiler keeps two lexical slots holding
the same object pointer and invalidates both names' field narrowings for
ordinary and logical writes.

This does not extend the rule to number operands, key variables, other
computed target expressions, computed keys in the initializer, arrays,
accessors, prototype fields, property reordering, captured values,
module variables, object spread, escaping or multiple aliases, mutable
receivers, or objects from opaque calls. A structural type alone does
not establish that a value is an own-data literal. The string literal
`'0'` is one key spelling; a numeric operand `0` remains outside scope.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/direct-field-logical-assignment/run.mjs

The lanes are TypeScript strict, Node erase-only, and TSA → SA check →
build-exe → actual native execution. Native exit and raw streams must
match Node. Separate scope controls must type-check, execute as JS, and
then emit the named lowering refusal rather than being mistaken for a
native match. Set TSA_TRANSLATOR to reproduce the earlier baseline.
