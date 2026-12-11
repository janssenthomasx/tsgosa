# Compound optional scalar conditions

An ordinary named function's if statement can test a tree of short-circuit
and/or/negation with a proven optional scalar slot. Leaves are ordinary
uncaptured local number, boolean and string slots, similarly typed direct
fields of a proven local plain data literal, scalar literals, and simple
unshadowed direct same-file zero-argument functions with a declared scalar
result. A static string-literal field key uses the same layout as the dot
spelling where available. The scoped rule does not apply in a pre-existing
flow-narrowed context.

The compiler tests each reached operand's actual truthiness and existing
presence flag without building a merged value. Operands are evaluated
once in order, later operands are skipped when appropriate, and a thrown
predicate call exits before either arm is selected. No new narrowed
member or local facts are assumed in the arms or after an early exit; a
later call can change an earlier tested field. Boolean producing tests
are not used as a substitute for JavaScript's operand-valued && or ||.

Matching [while](../optional-while-guard/README.md),
[do-while](../optional-do-while-guard/README.md), and
[classic for](../optional-classic-for-guard/README.md) subsets are verified
separately. Value-producing logical expressions, other statement
contexts, opaque or captured record receivers, dynamic keys, indirect
calls and calls with arguments retain their previous lowering and refusal
rules.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/optional-compound-guard/run.mjs

Official TypeScript strict and independent Node erase-only both run.
Each positive source compares the real native exit and both raw streams
against Node, after the TSA and SA CLI pipeline. The scope controls
type-check and execute in Node before retaining their prior named TSA
refusal. Set TSA_TRANSLATOR to replay the earlier baseline.
