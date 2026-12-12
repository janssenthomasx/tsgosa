# Reading values of a closed typed local scalar record

An ordinary explicitly typed local `const` object literal can mention
`null` and/or `undefined` in a scalar optional-capable field while
omitting another optional field. Without context on that partial
literal's supplied fields, the emitter previously tried to store an
unmaterialized nullish value as a register and could not check the SA.

For a closed record with only direct scalar reads, the emitter now
uses the declared contextual field types for the supplied literal
keys. It still builds the literal and visits each property in source
order. The existing object coercion stores the ordinary declared
layout and initializes omitted optional slots. Reads therefore keep
explicit null distinct from undefined, and present zero, false and
empty string do not become absent.

This profile requires a single typed literal `const`, uniquely
named data keys, only literal scalar initializers, an unshadowed
`undefined` when used, and no mutation, capture, ownership observer
or record escape. An explicit own undefined property and a missing
property have the same value on read but not identical ownership
semantics. This change does not add that ownership distinction,
new layouts, caller/consumer rules, or broader destructuring.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/local-nullish-record-values/run.mjs
~~~

The strict, Node erase-only and native lanes are separate. The
unchanged out-of-scope cases assert their previous SA check stage;
they are not counted as executed native tests.
