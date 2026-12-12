# sagrep host I/O: targeted Linux acceptance

The original results below describe the first release. See [the follow-up](#follow-up-listing-status-and-exact-argv-boundaries-linux) for the current compiler and additional regressions.

This integrates the host I/O additions and demo from [layola13/tsgosa bd987169](https://github.com/layola13/tsgosa/commit/bd987169b2) on the existing fork P40 tree, not the intervening upstream history. The host prelude is opt-in. A normal user function named hostArgc, or a different host-prefixed function, must not silently become an intrinsic. The guard requires a matching local ambient declaration with the expected argument and return types, no overloads, no spread, and explicit TSSLA_HOST_IO=1.

## Change and observed result

The unmodified app on this fork produced a count together with a file name under -lc instead of just the name, and omitted the implicit stdin label for -l. Normalize the flags supplied to all search paths so listing dominates counting. Supply the same label for explicit and implicit stdin.

The same bridge, strict TypeScript, Node, SA check and new non-incremental SA build were used for both snapshots. A non-fatal function-size warning remains (3068 instructions after the change). Exact SHA-256, tool statuses, cases and source tree are in [receipts.json](receipts.json). Seven bounded non-host controls emitted byte-identical SA compared to P40. The separate guard test covers opt-in, ordinary functions, wrong signatures and the state after a rejection.

| Gate | Before app fix | After |
|---|---:|---:|
| Miniature shape preflight | 13/13 | 13/13 |
| CLI base | 12/13 | 13/13 |
| CLI argv | 8/13 | 13/13 |
| Pinned sala correctness only | not run here | passed, failure list empty |

The separate [sala specification](https://github.com/layola13/sala/blob/fb058a32d577b00ed0da4468dae0a2191d05ecfb/demos/grep/verify.py#L25-L123) checks 21 GNU comparisons, 5 specification cases, 7 byte-exact three-way comparisons, three sorted source searches and the listing, large-file and late-NUL controls. Its empty-pattern refusal (rc 2) is deliberately different from GNU grep -F matching every line. This is a single-machine correctness result only. **No timing, ranking or full-language compatibility claim.**

## Recheck

Use the repo's regular bridge and oxc-parser installation. Set TSSLA_TOOLS to its absolute package root, SA_STD_DIR to the matching SA library directory, and SA, TSC to the intended compiler and TypeScript CLI paths. From the repository root, with an empty OUT directory, use:

```sh
set -eu
: "${TSSLA_TOOLS:?}" "${SA_STD_DIR:?}" "${OUT:?}" "${TSC:?}" "${SA:?}"
export TSSLA_TOOLS SA_STD_DIR
src=tssla/tests/host-io/sagrep.ts
node tssla/tests/host-io/guard.mjs
node "$TSC" --ignoreConfig --strict --noEmit --target esnext --skipLibCheck "$src"
TSSLA_HOST_IO=1 TSSLA_DATE_TZ=UTC node tssla/translate.mjs "$src" "$OUT/sagrep.sa"
"$SA" check "$OUT/sagrep.sa"
"$SA" build-exe "$OUT/sagrep.sa" --no-incremental -o "$OUT/sagrep-tsa"
```

Run both groups in [checks/cli.py](https://github.com/janssenthomasx/sala/blob/f784ec9b12461b1905eacf3cd4e8c4fe8f51c563/demos/grep/checks/cli.py) with --role sa-native and this build's own binary hash. Run only the pinned correctness function with the public SCI source root set to the revision in the receipt and a fresh scratch directory. A different source snapshot may change search line counts.

## Follow-up: listing status and exact argv boundaries (Linux)

Base [cd9c6852](https://github.com/janssenthomasx/tsgosa/commit/cd9c68523d6b16a4ba9478aa1d940a1325371a22).
The original app printed a nonexistent operand as a file and always returned
success in listing mode. Six of eleven added cases disagreed with ripgrep
15.2.0. The listing change alone passed the added cases and the previous
correctness gates on the original compiler. That is regression evidence only.

The current build uses [SCI ca28dc0f](https://github.com/layola13/sci/commit/ca28dc0f160e1bc2211a0badae6b26ecb5deff2c)
(SA SHA-256 `effaecfeb6652876629be46efab649efb3b6a5439724dfe4839603c9c154adf0`).
**TSA never invokes the SLA plugin.** The separately pinned
`sa_plugin_sla@a274cb8a` is not a second TSA route. Strict TypeScript, the
opt-in guard, translation, SA check and a fresh non-incremental native build
succeeded. The new executable's SHA-256 is
`24ea57348320614e1597abe9d75dd244f1489fc8790dc7ea2467dd3aec1c4ee7`.
[files-argv.json](files-argv.json) records the exact source, dependency,
tool, gate and receipt hashes. The pinned public SCI **search data** remains
`20e6e650` as before; it is not the compiler revision.

| Current native check | Result |
|---|---|
| Listing compared to rg | 11/11, exact status and stdout, tool-specific stderr checked |
| Explicit symlink to a file and FIFO | 2/2 refused, separate from rg |
| Argument boundary probes | 15/15, including 6 fail-closed empty-argument cases |
| Miniature smoke, CLI base, CLI argv | 13/13 each, no timing |
| Pinned sala correctness only | Passed, 101 processes: 46 TSA + 38 GNU grep + 17 rg |
| Default translator controls | 7 emitted SA files byte-identical to P40, not the full suite |

Listing uses the already selected host metadata interface, not an open to test
for existence. Each ordinary explicit file is emitted in argument order.
A listing error wins over a successful operand (2); otherwise at least one file
returns 0 and an empty listing returns 1. Listing checks directory access,
entry lookup and emitted byte counts. Entry names are copied into paths before
releasing each owned entry. A listing error below a directory remains an error
even if other entries produce output. Special operands are not searched to
infer whether they are regular files. This is not a guarantee of identical
ignore-file, symlink, race, or sort behavior across every filesystem.

The previous argv adapter ignored errors from a filesystem read. The new one
uses the [environment](https://github.com/layola13/sci/blob/ca28dc0f160e1bc2211a0badae6b26ecb5deff2c/sa_std/os/env.sai)
and [JSON](https://github.com/layola13/sci/blob/ca28dc0f160e1bc2211a0badae6b26ecb5deff2c/sa_std/encoding/json.sai)
interfaces. No filesystem fallback, global permissions or new host intrinsics
are enabled. The bound is the real argc including the executable. The code
requires an array with that count and checks the index, lookup and string
type. Only an owned copy of the decoded bytes leaves the copy function.
For every acquired handle the nested functions release the child first,
then the document, then the environment buffer, once each even when a nested
operation fails. The string is returned only after checking all release
statuses. The existing opt-in file-search implementation can open caller-supplied
paths and is **not a sandbox**. This change does not add descriptors, shell
execution, networking, or file writes. It does not certify all historic host
allocations, diagnostics under failed writes, or general I/O failure behavior.

The [pinned Linux JSON helper](https://github.com/layola13/sci/blob/ca28dc0f160e1bc2211a0badae6b26ecb5deff2c/src/runtime/sa_std/core_misc.zig#L379-L430)
omits empty arguments. With a count mismatch the app exits 2 with a diagnostic
before consuming operands. It cannot tell whether an empty pattern or an empty
path was lost, so it does not reconstruct either. This meets the pinned
sala empty-pattern refusal, **not** GNU grep's valid empty-pattern semantics.
The tests cover normal UTF-8, not arbitrary non-UTF-8 argv. No performance,
cross-host, or complete frontend compatibility claim is made.

To replay the added probes after building as above, pin your independently
built executable and the chosen rg 15.2.0 binary first. The tests only create
small, temporary synthetic fixtures:

```sh
set -eu
: "${OUT:?}" "${BINARY_SHA256:?}" "${RG:?}" "${RG_SHA256:?}"
python3 tssla/tests/host-io/files.py --binary "$OUT/sagrep-tsa" \
  --binary-sha256 "$BINARY_SHA256" --rg "$RG" --rg-sha256 "$RG_SHA256"
python3 tssla/tests/host-io/argv.py --binary "$OUT/sagrep-tsa" \
  --binary-sha256 "$BINARY_SHA256"
```
