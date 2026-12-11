# Checked array assignment defaults as a direct const initializer

In an ordinary declaration such as
`const result = ([first = loadFirst(), second = loadSecond()] = input)`,
a throwing default now exits before that target or any later target is
written. Earlier writes stay visible to catch and finally. On normal
completion, `result` refers to exactly `input` and not a new array.

This is a single uncaptured local const declaration whose entire
initializer is the existing
[checked flat scalar assignment](../local-destructure-default-assignment/README.md).
The source is an identifier with the existing closed literal array
proof. Source, result and scalar storage use their existing layouts;
the only additional permitted uses of either array are strict identity
comparisons to each other after initialization in the same block. The
RHS is loaded once and kept through sequential writes. An abrupt
completion discards the held RHS and does not initialize result; a
normal completion stores the original value.

This does not add arbitrary expression operands, object assignments,
mutable or multi-declaration destinations, captured or escaping arrays,
member targets, optional element layouts, custom iterators, or a
new source-argument rule.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/array-default-const-initializer/run.mjs
~~~

The suite checks strict TypeScript, Node erase-only, and actual native
exit/raw output independently. Optional-array coercion retains its
named refusal. Set `TSA_TRANSLATOR` to compare another revision.
