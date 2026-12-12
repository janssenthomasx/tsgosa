# sagrep host I/O: targeted Linux acceptance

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
