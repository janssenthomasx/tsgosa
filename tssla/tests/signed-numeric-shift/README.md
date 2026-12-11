# Ordinary Number signed right shifts

`value >> count` now interprets the low 32 bits of the already
evaluated Number as signed, applies an arithmetic right shift by
`ToUint32(count) & 31`, then returns the exact signed Number result.
The emitter reuses the bounded conversion from
[unsigned shifts](../unsigned-numeric-shift/README.md). It truncates
the returned word to 32 bits and sign-extends that word to the SA
register width before shifting. The range is `[-2**31, 2**31 - 1]`.
The existing unsigned path retains its zero-filling interpretation.

`value >>= count` uses this operation only for the same stable
noncaptured numeric local `let` proven by the unsigned profile, for
example inside a named function with `let value: number = 2147483648`.
The old value is read before the RHS; the normal result is written
once and returned, and a throwing RHS has no writeback. The original
operand evaluation is not repeated. General left-operand abrupt
completion, non-number coercions, BigInt, optional/tagged operands and
computed, captured, parameter, member or module compound targets do not
gain support. The change does not alter calling conventions, storage,
other bitwise instructions, or the runtime.

Run with the pinned tools in the [strict profile](../strict-profile/README.md):

~~~sh
TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
  node --test tssla/tests/signed-numeric-shift/run.mjs
~~~

The independent lanes are quiet TypeScript `--strict --noEmit`, Node
erase-only, and TSA/SA native check, build and run. Native exit and raw
stdout/stderr are compared with Node. The two named refusals are tested
as separate lowering outcomes. Set `TSA_TRANSLATOR` to test another
revision.
