# Compound optional scalar while conditions

A named function's while statement may use the same proved scalar
predicate tree as the if subset: short-circuit and/or/negation over
representable local scalar values, including at least one proven optional
slot. Scalar literals, direct fixed-record fields and simple unshadowed
same-file zero-argument scalar calls follow the existing condition proof.

The test is evaluated again at the loop head after the body or continue.
Each reached operand is evaluated once using its live value and presence;
a short circuit skips subsequent work. Mutating a field in the body or
during the condition does not create a new narrowing assumption.
A throw exits before starting another body execution. Break and return
still leave the loop without another test.

The rule here changes only while conditions. The matching
[do-while](../optional-do-while-guard/README.md) and
[classic for](../optional-classic-for-guard/README.md) subsets are tested
separately. The existing if rule, value-producing logical expressions,
already-narrowed contexts and opaque or captured record access retain
their previous lowering. No runtime or object layout changes.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/optional-while-guard/run.mjs

The three lanes independently type-check, execute in Node and compare
the actual native result via TSA and SA. Boundary cases must pass the
first two lanes before retaining the named native-lowering refusal.
Set TSA_TRANSLATOR to replay the earlier baseline.
