# Defaults in a standalone flat record assignment

In a standalone assignment like
`({ first = loadFirst(), second = loadSecond() } = record)`, a throwing
default now exits before the corresponding target or any following
target is written. Earlier writes stay visible to catch, finally, and
later defaults. Property order in the pattern determines this sequence,
not the order of fields in the stored record. A missing optional field
takes a default; a present zero, false, or empty string does not.

This reuses the existing fixed-record declaration and
[checked scalar assignment defaults](../local-destructure-default-assignment/README.md).
The receiver must be an uncaptured, unaliased const record initialized
by a plain literal with scalar values. The single use is the assignment;
the existing stored data fields and their presence words are read
without copying the record. Every assignment target is an uncaptured
mutable local number, boolean, or string matching the field. The selected
keys are fixed identifiers or string literals and the default
expressions follow the same scalar proof as the array profile.

This does not extend record parameters or fresh object expressions,
accessors, aliases, spread/rest, nested or computed keys, explicit
nullish literal layouts, member targets, or value-producing expressions.
It does not alter the earlier array assignment or declaration paths.

See the [separate private record parameter profile](../private-record-default-assignment/README.md)
for the restricted sole-parameter form.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/local-object-default-assignment/run.mjs
~~~

The suite checks strict TypeScript, Node erase-only, and actual native
exit and raw streams independently. The computed-key fixture must retain
its named refusal. Set `TSA_TRANSLATOR` to compare another revision.
