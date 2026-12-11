# Caught completion of numeric binary operands

If the left operand throws, evaluation of the right operand must not
start. This profile observes the existing exception flag after a
proved direct Number-returning call and before the next operand. A
direct throwing RHS also unwinds before performing the arithmetic;
the saved left Number is discarded on that path. The caught exception
and writes already completed are unchanged. Normal operands evaluate
once, and the operator consumes the left snapshot rather than reading
its source again.

This covers direct expression statements and single ordinary
noncaptured `const` Number initializers within one handled try region
in a same-file named function, with no enclosing loop or outer
expression operands. The operators are Number `+`, `-`, `*`,
`/`, `>>` and `>>>` on their existing representations. The left
operand is a known plain Number-returning function call with direct
Number/boolean arguments. The right is a plain Number read or literal,
a proved Number local increment/decrement or pure simple assignment,
or another call of that same direct shape. The active try region
must have a catch handler; existing catch/finally order is retained.

Nested expressions and initializers of `let` or multiple bindings,
member/closure/optional calls, ad hoc or tagged coercions, loops,
nested try, finally-only and uncaught paths do not gain support.
This does not change the call ABI, runtime, other operators, or
general exception handling.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/caught-numeric-binary/run.mjs
~~~

Quiet TypeScript `--strict --noEmit`, Node erase-only, and actual SA
check/build/native execution are separate. The native lane compares
exit and exact stdout/stderr; the explicit any fixture verifies its
existing name at lowering rather than counting it as a native run.
Set `TSA_TRANSLATOR` to compare a different revision.
