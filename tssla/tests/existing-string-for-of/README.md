# Existing local string targets in for-of

`for (unit of text)` now uses the
[ordinary Unicode scalar loop](../string-for-of/README.md) when `unit`
is an existing initialized, uncaptured mutable string local in a
non-generic ordinary named function, outside enclosing control regions.
It writes that original slot before each body, not a replacement
binding. Empty input leaves the slot untouched. A break or throwing
body leaves the most recently assigned complete scalar, unless the
body itself changes the slot.

The receiver is evaluated once and held independently of the slot. In
`for (text of text)`, writes to `text` cannot change the iteration source.
The existing string representation and bounded byte cursor are unchanged.
This is not a new iterator protocol or UTF-16 representation. Parameters,
module cells, captured bindings, nested existing-target loops, member
targets, var declarations, optional/boxed receivers and async iteration
do not gain support from this profile.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/existing-string-for-of/run.mjs
~~~

Strict TypeScript, Node erase-only and actual native exit/raw streams
are independent. A member target retains its named refusal. Use
`TSA_TRANSLATOR` to compare another revision.
