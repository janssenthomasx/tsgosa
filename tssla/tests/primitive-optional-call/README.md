# A direct optional primitive toString call

`value?.toString()` and `value?.['toString']()` work as one-hop,
zero-argument calls on the existing typed number, boolean, and string
representations, including their literal and nullable forms. The receiver
is evaluated once. Both null and undefined produce the undefined value,
not null or a string. Zero, false, empty string, and ordinary NaN still
invoke the method. Number formatting uses the same implementation as the
ordinary non-optional method; this change isn't a new number formatter.

The output uses the existing optional string payload and presence flag.
This does not add support for optional callee invocation, numeric radix
arguments on a nullable receiver, longer unparenthesized chains, optional
methods on generic boxed/union/object values, or any new array or runtime
layout. Ordinary method calls and `String(value)` are unchanged.

Run with the pinned tools specified in the [strict profile](../strict-profile/README.md):

```sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/primitive-optional-call/run.mjs
```

The test reports independent TypeScript, Node erase-only, and true-native
lanes. A strict failure does not prevent Node or native evaluation.
The native lane compares status and raw bytes to Node (no new goldens).
The test runs the existing historical `rm2-opt-optchain` fixture in place.
Set `TSA_TRANSLATOR` to an older translator to measure the same sources
on the baseline.
