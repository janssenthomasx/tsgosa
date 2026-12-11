# One checked binary on the right of a Number addition

This covers an outer Number `+` whose left is an ordinary numeric
literal or plain local Number read and whose immediate right is one
already-proved [caught numeric binary](../caught-numeric-binary/README.md).
It includes the prior [single update argument](../caught-right-call-update/README.md)
when that is already valid within the inner binary. The outer
expression must still occupy the same direct statement or single
ordinary Number `const` initializer in one active handled try.

The outer left Number is evaluated once, then kept in a scalar stack
slot with its register released. The inner binary uses the existing
exception checkpoint with no outer operand register in scope. Only
normal completion reloads the saved left value and does the addition.
A throw skips the remainder of the inner operand or the outer sum
as appropriate, without undoing effects already completed.

The change does not select a nested operand on the left, other outer
operators, deeper trees, member or call expressions on the outer
left, or other exception and declaration contexts. It does not
change layouts, calling conventions, runtime or backend code.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/caught-nested-right/run.mjs
~~~

Strict TypeScript, Node erase-only, and native SA check/build/run are
independent. Native exit and stdout/stderr are matched to Node; the
negative fixture retains its existing named lowering refusal. Set
`TSA_TRANSLATOR` to compare another revision.
