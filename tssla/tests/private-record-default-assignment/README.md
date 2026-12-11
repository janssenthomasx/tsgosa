# Defaults in a flat record assignment from a private parameter

A throwing default in a standalone ordinary flat record assignment now
keeps the earlier writes and skips the current and following writes
when the source is a proved private record parameter. Present values
still skip defaults. Missing optional fields are read using the
existing presence words and properties are processed in pattern order.

The named function must have one uncaptured, unaliased ordinary
parameter, with a flat declared record of number, boolean, or string
data fields. Every use of the function must be a direct top-level call
with its own fresh literal containing only matching scalar properties.
All required properties are supplied; optional ones can be absent. The
callee uses the source only for the selected assignment. Existing
literal construction and call coercion retain their layout and field
order rules; no argument conversion, ABI, or storage change is added.

Assignment targets and defaults follow the same proof as the
[local fixed-record profile](../local-object-default-assignment/README.md).
Captures, alternate references, cold nested call sites, opaque incoming
values, other use or escape of the source, multiple parameters, and
nonliteral dispatch do not gain support. Neither do dynamic or
computed keys, nullish literal layouts, or object-valued expressions.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/private-record-default-assignment/run.mjs
~~~

Strict TypeScript, Node erase-only, and actual native exit/raw streams
are independent. The computed-key fixture retains its named refusal.
Set `TSA_TRANSLATOR` to compare another revision.
