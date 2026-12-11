# Array.join: nullish values and holes

```sh
TSSLA_TOOLS=/absolute/path/to/parser-tools SA_BIN=/absolute/path/to/sa \
  node --test tssla/tests/array-join/run.mjs
```

For ordinary typed number, boolean and string arrays, a hole or a
null/undefined element contributes an empty field. It does not remove
that index's separators. TSA uses the existing typed absence sentinels
and optional presence word rather than trying to distinguish a hole
from an explicit undefined value.

An omitted or undefined separator uses a comma. A null separator still
converts to the literal string `null`, and an explicit empty string
still suppresses separators. Present values use the existing string
conversion, including zero, false, NaN, and strings spelled `null` or
`undefined`. Standalone `String(undefined)` is unchanged.

This is a change to `join` only, not any-box or array layout,
inspection, tuple layout, or other array methods. No display size
threshold is used. General boxed/composite elements and arguments stay
on the previous conversion path.

The fixtures compare raw stdout and stderr of Node and the actual
SCI-built executable. `TSA_TRANSLATOR` may point to another checkout's
translator to run the same regressions against a baseline.
