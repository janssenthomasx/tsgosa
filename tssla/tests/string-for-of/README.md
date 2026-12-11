# Ordinary string for-of

A synchronous `for (const unit of text)` (or `let`) over a
primitive string now iterates Unicode scalars that are already accurately
represented in the compiler's UTF-8 string storage. An astral scalar is
one iteration; a combining mark, variation selector, or joiner is still
its own iteration. This is not grapheme segmentation or normalization.

The receiver is evaluated once and does not reference the iteration binding. A throwing
direct receiver call does not enter the body. The cursor advances by
one to four bytes within the stored length and uses the existing bounded
string slice. No iterator registers remain live across the body, where
continue, break, return, and normal unwind retain the statement's behavior.
The array and tuple paths aren't changed.

This profile is limited to a simple uncaptured lexical identifier. It
does not extend optional/boxed receivers, existing-assignment or `var` targets,
captured iteration bindings, destructured targets, custom iterator
protocols, or async iteration. It does not change the string
representation: lone UTF-16 surrogates aren't faithfully stored, and
other indexing/length APIs are not covered by this change.

See the [separate existing-local target profile](../existing-string-for-of/README.md)
for the restricted assignment form.

Run with the pinned tools from the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/string-for-of/run.mjs
~~~

Strict TypeScript, Node erase-only, and TSA → SA check → native build →
actual execution are separate checks. The native process exit and raw
streams must match Node; Set iteration is a named lower-stage refusal.
Set `TSA_TRANSLATOR` to compare another revision.
