# Flat typed destructured function parameters

Direct named calls to non-generic function declarations can bind flat
parameters such as `function f({ count: n, visible }: Options)` or
`function g([head, , last]: number[])`. The aggregate annotation must be
a scalar data record or a typed scalar array. Bound values use the
existing number, boolean, and string storage, including optional forms.
Missing fields, holes, and short arrays retain undefined. For optional
slots, explicit null is still distinct from undefined.

Argument expressions run once in caller order. Compatible aggregates
are passed by their existing handle, so a later explicit argument's
write to a data field or an existing array element is visible to binding. Fresh literals
can use the existing structural conversion. A layout-changing conversion
of an existing argument is rejected rather than copying it before the
later arguments run. Binding happens in parameter order, so an existing
default on a later **ordinary** parameter can use the established leaves.

Simple defaults on scalar leaves are covered by the
[flat parameter defaults profile](../flat-parameter-defaults/README.md).
This does not implement nested/rest/computed patterns, a default on the
whole pattern, captured pattern leaves,
nullable/unknown containers, tuple iterators, accessor-backed records,
spread calls to these functions, or using such a function as a value.
Those aren't covered by the flat data-and-layout contract. No array or
call ABI has changed. Element reads use the existing typed read, not an
assumption that a scalar array is dense or long enough.

Run with the pinned tools specified in the [strict profile](../strict-profile/README.md):

```sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/flat-destructured-parameters/run.mjs
```

The independent lanes are strict TypeScript, Node erase-only, and TSA →
SA check → native build → actual executable. Native output must match
Node's exit and raw streams. Set `TSA_TRANSLATOR` to another translator to
run the same fixtures on an older candidate.
