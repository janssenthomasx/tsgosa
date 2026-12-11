# Local scalar truthy assignments

The same [local scalar slots](../local-nullish-assignment/README.md) used
by nullish assignment also support value &&= fallback and value ||= fallback.
These use scalar truthiness, not presence: false, zero (including signed
zero), empty string, NaN, null, and undefined are falsy. AND evaluates and
stores its RHS only for a truthy binding; OR does so only for a falsy one.

The result is the selected scalar, not a boolean test. When the assignment
is skipped the original value, including its null or undefined presence
state, survives. A taken RHS runs once and is stored only if it completes
normally. Ordinary AND, OR, and nullish assignment retain their old paths.

This covers ordinary mutable named-function let bindings and parameters
on the existing number/boolean/string carriers and nullable forms. See the
[direct local field profile](../direct-field-logical-assignment/README.md)
for bounded field assignments. It does not add captured variables, computed/index targets, globals,
or var/const/narrowed shadow bindings. The assignment RHS must fit the
existing scalar carrier; no shared ABI, layout, or runtime changes are needed.
The signed-zero fixture uses an arithmetic negative-zero producer to
isolate assignment. The [numeric negation profile](../numeric-negation/README.md)
covers unary minus itself.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/local-truthy-assignments/run.mjs

The lanes are official TypeScript strict checking, Node erase-only, and
TSA → SA check → native build → actual execution. Native exit and raw
streams must match Node. Set TSA_TRANSLATOR to reproduce the older baseline.
