# Value presence regression tests

From the repository root, run with Node 24, the checkout's
`tssla_bridge.node`, and a compatible native SCI toolchain on PATH:

```sh
TSSLA_TOOLS=/absolute/path/to/parser-tools SA_BIN=/absolute/path/to/sa \
  node --test tssla/tests/value-presence/run.mjs
```

`TSSLA_TOOLS` is a directory with `oxc-parser` under its `node_modules`
(verified with version **0.162.0**). `SA_BIN` may be omitted if `sa`
is on PATH. Configure the toolchain's normal standard library and
linker dependencies before running. The tests use the public TSA CLI,
compile the resulting SA with `sa build-exe`, and compare both output
streams with a direct Node execution (no hand-written golden text).
Each case builds in its own temporary directory.

Set `TSA_IR_ONLY=1` on machines without a compatible SCI backend. This
still runs the Node oracle and the translator and inspects the emitted
SA, but does not validate runtime parity. Set `TSA_TRANSLATOR` to an
absolute path to another checkout's `tssla/translate.mjs` to compare a
known baseline with the same cases.

Coverage: parsing results and Date getters that return ordinary NaN,
present zero and finite numbers, distinct null and undefined values at
the typed-slot boundary, and Date truthiness for epoch, ordinary and
invalid timestamps. This suite does not claim Date reference identity
or compatibility for every Date conversion.
