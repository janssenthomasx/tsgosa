# Defaults in a standalone flat array assignment

An ordinary assignment statement with fixed local number, boolean, or
string targets, such as `[first = f(1), next = f(2)] = input`, observes a
throwing default before committing its target or visiting any later leaf.
Earlier successful writes remain visible in catch and finally. Present
values including zero, false, and the empty string do not take defaults;
a short array reads undefined. Earlier writes are also visible to later
defaults that read those locals.

The front end only selects simple uncaptured mutable scalar locals of the
same type, in an ordinary private named function of a standalone file.
Each non-elided target has a default. Defaults are same-type literals or
locals, or direct same-file scalar calls with literal or local scalar
arguments. At least one default is such a call. The source is a plain
scalar array literal, its closed const local, or the only parameter of the
function when every use of that function is a direct call with its own such
literal. The source is retained once and the existing scalar default and
exception routing are used; no iterator or array storage changes.

This does not add value-producing expressions, rest/nested or member
targets, captured targets, optional array element layouts, sparse
literals, opaque array transport, custom iterator dispatch, or arbitrary
default call expressions. Ordinary declarations and assigned values
whose expression result is observed still use the earlier path.

See the [separate direct const initializer profile](../array-default-const-initializer/README.md)
for the restricted case that observes the result identity.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/local-destructure-default-assignment/run.mjs
~~~

Strict TypeScript, Node erase-only, and TSA → SA check → native build →
actual execution are separate lanes. Native exit and raw output streams
must match Node. The optional-array fixture preserves its existing named
lower-stage refusal. Set `TSA_TRANSLATOR` to compare another revision.
