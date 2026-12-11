# Compound optional scalar do-while conditions

The post-tested loop can use the existing scalar predicate proof for a
named function: a short-circuit and/or/negation tree with at least one
proven optional scalar slot. The established limitations for direct
local fields, scalar locals and simple unshadowed zero-argument predicate
calls still apply.

Eligibility is checked in the enclosing scope, independent of body-local
shadowing or facts changed while emitting the body. At runtime the first
body always runs before the test. Ordinary and labelled continue reach
the post-test; break and return bypass it. Reached operands read their
live values and presence once, and a thrown test does not enter another
body. No new narrowing, merged operand value, or object layout is used.

The [classic for subset](../optional-classic-for-guard/README.md) is tested
separately. Value-producing logical expressions and unsupported receiver,
call or narrowing shapes retain their previous lowering. The existing if
and while paths are unchanged.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/optional-do-while-guard/run.mjs

The three lanes are official strict TypeScript, independent Node erase-only,
and TSA → SA check → native build → actual executable. Prior refusals
remain separately identified; successful native cases compare exit
status and both raw streams against Node. TSA_TRANSLATOR can replay the
earlier baseline.
