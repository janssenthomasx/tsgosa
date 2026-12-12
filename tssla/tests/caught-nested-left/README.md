# Caught left-nested Number addition

If the left operand in `(left() >>> count++) + local` throws, JavaScript
skips the inner right-side increment and the enclosing addition. The new
one-level case reuses the existing checked Number binary emitter. Only on
normal completion does it read the outer right Number, so any successful
inner local write is already visible there.

This applies in the existing handled single-try region for a whole
discarded expression or direct single Number const initializer. The inner
left is an already-proved direct Number call, and the inner right is one
of the already-proved ordinary Number forms. The new outer right is only
a Number literal or ordinary noncaptured Number local read. The existing
right-nested path retains its earlier left snapshot. Deep operand trees,
effectful outer operands, mutable initializers, other outer operators,
and general exception propagation are outside this proof. No target
representation or calling convention changes.

Run the independent strict TypeScript, Node erasure, TSA/SA check and
native stdout/stderr/exit checks with:

```sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test --test-concurrency=1 tssla/tests/caught-nested-left/run.mjs
```
