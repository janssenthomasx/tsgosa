# Static own-record for-in

The entry-code subset supports a fresh, effect-free object literal or a
previously initialized private module-top const holding that literal.
A named receiver must be used only as this kind of loop operand.
The loop declares one read-only const key. Literals use unique static
data keys and simple number, boolean or string literals as values.
There is no claim about object property layout or dynamic enumeration.

Keys come from the actual literal, not from its annotation or the physical
slot order. Canonical array indices from zero through 4294967294 enumerate
first in ascending numeric order. Other strings stay in insertion order,
including zero-padded numerals, "-0" and "4294967295". The loop emits from a
private string table and keeps no live receiver or loaded key across the
body. Nested break, continue and throw use the existing control flow.

Only one standalone entry file is supported, with no exported record,
opaque calls, callable bodies, property effects or receiver escape.
It permits ordinary scalar work and genuine, unshadowed console.log.
Arrays, computed/spread/accessor/prototype fields, effectful receivers and
initializers, existing binding targets, let/var iteration declarations and
enumeration inside functions remain explicitly unsupported.

Run with the tools pinned in the [strict profile](../strict-profile/README.md):

    TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa \
      node --test tssla/tests/static-record-for-in/run.mjs

The three lanes are official TypeScript strict, independent Node erase-only,
and TSA → SA check → SA build-exe → actual executable. Positive source cases
compare raw output and exit status against Node. Separate boundary controls
must pass strict and Node before producing the named lower refusal. Set
TSA_TRANSLATOR to replay the earlier baseline.
