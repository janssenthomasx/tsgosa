# Unary numeric minus and signed zero

On the existing numeric scalar slots, unary minus evaluates its operand once
and preserves the sign change for both zeros. The observable check uses a
reciprocal: 1 / -(+0) is negative infinity, and 1 / -(-0) is positive infinity.
Finite nonzero values, infinities, and ordinary NaN keep their existing number
semantics. In-band numeric absence and optional flags are not arithmetic
results: when a typed array miss supplies undefined, negation gives a present
NaN, even after a second negation. A numeric null marker gives negative zero.

The lowering is scoped to existing number/enum (including numeric literal and
optional) representations. It does not change binary subtraction, Number
formatting, or the representation of typed slots. It does not introduce
BigInt, general ToNumber coercion, or new any/union cases. In particular, the
standalone console rendering of negative zero is separate; reciprocal results
test the value without relying on that rendering.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/numeric-negation/run.mjs

The lanes are official TypeScript strict, Node erase-only and the TSA → SA
check → build-exe → actual native chain. Five numeric sources match exit and
raw streams. The BigInt source passes strict and runs under Node but must
remain a named TSA rejection, not a counted native match. Set TSA_TRANSLATOR
to reproduce the older baseline.
