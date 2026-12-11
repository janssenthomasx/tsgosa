# TSA strict profile (optional audit)

This is a separate report, not a new interpretation of the native
differential gate. It neither changes the historical fixtures/goldens nor
uses them as the reference output. The reviewed manifest pins all 64
source files by SHA-256: 51 from `repr-matrix`, 13 from `d30-inst-scalar`.
Added, missing, duplicate, or edited fixtures fail setup until the
manifest is explicitly reviewed.

| Lane | What it measures |
| --- | --- |
| `tsc_strict` | Official TypeScript `--strict --noEmit` with file-local diagnostics. Only a quiet exit 0 is accepted. An error without a source location or a missing/timed-out tool is not a type verdict. |
| `node_erase_only` | Node `--experimental-strip-types` execution. Exit 0 does **not** imply TypeScript accepted the source. |
| `true_native` | TSA CLI → `sa check` → `sa build-exe --no-incremental` → actual binary. A match requires the same return code and both raw output streams as Node. No interpreter, golden, or strict verdict is used as the comparator. |

The lanes do not skip each other. A strict-rejected source can still
execute under Node and match natively; it stays strict-rejected. If the
Node invocation fails, the runner still attempts the native chain and
does not claim a match. JSON shows all per-case exit/diagnostic details,
raw stream paths, and hashes; summary and overlap counts are separate.
No type-rejected case is counted as strict success.

Every run also checks a **separate sentinel**, not in the historical 64.
The untyped parameter must produce TS7006 under `--strict`, while the
Node-erased source and real native executable must each exit 0 and
produce exactly `37\n` with empty stderr. `--sentinel-only` runs just this
short end-to-end check and reports `case_count: 0`.

## Reproduce

Use Node **v24.22.3**, the lockfile's official **TypeScript 6.0.3**
package, **oxc-parser 0.162.0** under `TSSLA_TOOLS/node_modules`, and
the native SCI toolchain from **20e6e650cde5887386c30d4912c1caec206a98fb**
(`sa --version` reports `sa 0.1.11-优化-20e6e650`). Point
`SA_STD_DIR` to the matching standard library. Use the real TypeScript
package's `bin/tsc`, not an npm shell shim. An explicit
`--sa-sha256` also verifies the native executable against your known
build; the report always records its actual digest, compiler/bridge
digests, tool versions, and platform.

```sh
export TSSLA_TOOLS=/path/to/parser-tools
export SA_STD_DIR=/path/to/pinned/sci/sa_std

node tssla/tests/strict-profile/run.mjs \
  --out /path/to/new-or-empty-output-dir \
  --tsc /path/to/typescript/bin/tsc \
  --sa /path/to/sa --sa-sha256 YOUR_PINNED_BINARY_SHA256

node --test tssla/tests/strict-profile/test.mjs
```

The strict lane uses `--ignoreConfig --strict --noEmit --pretty false
--moduleDetection force --target esnext --skipLibCheck` and an empty
`--typeRoots`: declaration-library checking is skipped and ambient
auto-inclusion is disabled, but the complete fixture itself is checked.
All lanes run with UTC/C locale, and the TSA UTC Date string mode is set
for agreement with the pinned historical replay. Commands are fixed
argv lists with no shell, and only checked-in, reviewed sources are
run; the runner is not a sandbox.

`profile.json` and its stream files go under `--out`, with no change to
legacy receipts. Exit **0** means the audit completed and the sentinel
verified, **not** that every fixture type-checked or matched. Exit **1**
means the sentinel did not verify; exit **2** means setup or the audit
was incomplete. A native mismatch or explicit rejection stays visible
in its lane instead of being counted as a match.
