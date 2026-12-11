# One local Number update in a caught right call

In the existing [caught numeric binary profile](../caught-numeric-binary/README.md),
a proved direct right operand call can now take one prefix or postfix
`++`/`--` argument on a stable, uncaptured numeric `let` local. Its
formal parameter must be an ordinary Number parameter. All other
arguments are still pure ordinary Number or boolean reads/literals
matching fixed parameters.

The left evaluation and exception checkpoint are unchanged and run
before starting the right operand. If the left throws, the entire
right argument list is skipped, not just the call. If the right
runs, arguments are evaluated in their original left-to-right order
and the left value stays the already-evaluated snapshot. If the
right throws, writes from evaluating its arguments remain visible;
the existing unwind handles the exception.

The change is only a new admission to the existing guarded path, not a
new calling convention. Left arguments, multiple updates, assignments
within call arguments, rest/optional/opaque calls, captured or
parameter/member updates, nested operand expressions and other
expression/exception contexts are unchanged.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/caught-right-call-update/run.mjs
~~~

Strict TypeScript, Node erase-only, and SA check/build/actual native run
remain independent. Native exit and exact raw streams match Node for
each positive case; the negative case keeps its named refusal. Set
`TSA_TRANSLATOR` to compare another revision.
