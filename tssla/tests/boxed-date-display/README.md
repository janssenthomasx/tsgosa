# Private boxed Date display

```sh
TSSLA_TOOLS=/absolute/path/to/parser-tools SA_BIN=/absolute/path/to/sa \
  node --test tssla/tests/boxed-date-display/run.mjs
```

TSA can display an exact Date parameter through an annotated local
`const boxed: any = date` when that is the first statement of a named
void function in a single-file translation. Every remaining statement
must be a plain, unshadowed `console.log` of the local, its `typeof`,
its `String` result, or a literal scalar. Format placeholders are
not included. This is proof about the whole function, not only the
initializer's type.

The compiler uses a private Date discriminator in the existing
16-byte tag/payload box, storing the original Date handle, not its
millisecond value. Missing values still use the normal undefined
and null tags. The box cannot enter the general any ABI through
arguments, containers, aliases, closures, assertions, or returns.
Other Date boxing, including an `any[]` element, still rejects.

The two display operations reuse the existing Date paths:
`console.log` renders ISO (or `Invalid Date`) without a local-time
opt-in; `String` uses the existing explicit `TSSLA_DATE_TZ=UTC`
policy. The change does not implement boxed identity comparisons or
change typed Date methods, timestamps, or either formatting policy.

The tests compare Node and real SCI-built executable stdout/stderr,
including the published `rm-date-asany` case, invalid and nullish
values, ordinary `String(undefined)`, and unrelated boxed arrays.
`TSA_TRANSLATOR` may point to another checkout's translator for a
baseline run.
