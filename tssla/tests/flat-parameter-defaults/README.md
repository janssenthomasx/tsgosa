# Defaults on flat typed destructured parameters

In the [flat destructured parameter profile](../flat-destructured-parameters/README.md),
an individual scalar leaf can have a simple default. A missing field, short array,
hole, or explicit undefined chooses the default. Null, zero, false, the empty
string, and ordinary NaN are present and do not. Null and undefined results remain
distinct in an optional binding.

Initializers are limited to scalar literals, names, grouping, basic scalar
arithmetic, unary sign/negation, nullish coalescing, or a single direct call with
such operands. The result must fit the existing scalar layout. Earlier parameter
bindings can be used, but defaults cannot reference not-yet-bound parameters.
Arguments are evaluated first, then leaves bind and default left to right. In the
supported exception profile a throwing default skips later defaults and the body.

This does not extend nested/whole-pattern defaults, computed keys, rest patterns,
compound caller effects, captures, optional/dynamic calls, or generic result
layouts. It does not change existing declaration defaults, argument ABI, array or
object layout, or the shared runtime.

Run with the pinned tools specified in the [strict profile](../strict-profile/README.md):

```sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/flat-parameter-defaults/run.mjs
```

The independent lanes are official TypeScript strict checking, Node erase-only,
and TSA → SA check → native build → actual execution. The last lane compares
exit status and raw streams against Node, with no stored output golden. Set
`TSA_TRANSLATOR` to another translator to run the same sources on a baseline.
