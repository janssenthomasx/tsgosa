# Ordinary Number unsigned right shifts

`a >>> b` now zero-fills a 32-bit word, not a 64-bit integer. Both
ordinary Number operands use ECMAScript's `ToUint32` conversion, and only
the low five count bits choose the shift distance. The result is a
JavaScript Number in `[0, 2**32 - 1]`. The conversion uses the already
evaluated operands without repeating either evaluation or adding a call.
The handling of exceptions from general operand expressions is unchanged.

The emitter first tests the ordered binary64 interval
`(-2**84, 2**84)`. Nonfinite values and finite values outside this
interval have zero low word: all the latter are exact multiples of
`2**32`. Inside the interval, dividing by `2**32`, truncating the
exactly bounded quotient and subtracting its exact multiple gives a
remainder with magnitude below `2**32`. Both signed integer
conversions are in range. The low-word mask implements the unsigned
wrap, including negative inputs; the final shift uses a distance
between 0 and 31.

`value >>>= b` uses the same arithmetic for a stable, uncaptured
numeric `let` slot inside an ordinary named function, for example
`let value: number = -1`. It uses the
original target value read before the RHS, does not write if the RHS
throws, and returns the written Number. Properties, indices, captured
bindings, parameters and module/global bindings are not newly
supported by the compound profile. Other bitwise operators,
non-number coercions, generic/tagged/optional operands and the
runtime/ABI are not changed.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/unsigned-numeric-shift/run.mjs
~~~

The independent lanes are TypeScript `--strict --noEmit`, Node
erase-only, and TSA lowering, SA checking, native build and execution.
The native lane compares exit status and exact stdout/stderr bytes to
Node. The two negative fixtures assert the existing diagnostic name.
Set `TSA_TRANSLATOR` to compare another revision.
