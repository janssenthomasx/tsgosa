# Compound optional scalar classic-for conditions

The classic for subset reuses the existing proved scalar predicate:
the test must be a short-circuit tree with an actual optional scalar
slot in a named function. It does not add a value-producing expression
lowering, nor does it change if, while, do-while, for-in or for-of.

A proved header has either no initializer or one ordinary uncaptured
scalar let, initialized by a matching literal or a simple in-file
zero-argument scalar function. Updates may be absent, a simple numeric
local increment, decrement or literal compound write, a matching literal
write to an existing scalar slot or proved own data field, or a simple
in-file zero-argument scalar call. Unknown layouts, complex headers and
a captured iteration binding retain their previous behavior.

Initialization remains before the first test. Continue goes to the update,
then the next test reads the live presence and values; break and return
bypass the update. For a proved standalone update call, the exception is
routed before another test or body. No iteration environment is shared
with a closure: the new path does not admit a header binding that requires
observable fresh per-iteration cells.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/optional-classic-for-guard/run.mjs

Independent strict TypeScript, Node erase-only and actual native lanes
compare successful exit and both raw streams. Boundary cases retain the
exact named refusal after passing strict and Node. Set TSA_TRANSLATOR to
replay the previous baseline.
