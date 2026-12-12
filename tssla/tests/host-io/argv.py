#!/usr/bin/env python3
"""Exercise opt-in TSA argv decoding on the pinned Linux runtime, not timings."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--binary", type=Path, required=True)
    p.add_argument("--binary-sha256", required=True)
    a = p.parse_args()
    exe = a.binary.resolve(strict=True)
    if not exe.is_file() or hashlib.sha256(exe.read_bytes()).hexdigest() != a.binary_sha256:
        p.error("missing binary or digest mismatch")
    report = {"binary": a.binary_sha256, "cases": {}, "failures": []}
    usage = "usage: sagrep [-F] [-n] [-c] [-i] [-l] [-r] PATTERN [FILE...]\n"
    lost = "sagrep: argv count mismatch; empty pattern or path cannot be located\n"
    with tempfile.TemporaryDirectory(prefix="tsa-argv-") as tmp:
        root = Path(tmp)
        escaped = {
            "space": "a space", "quote": 'quote"leaf',
            "slash": "leaf\\path", "unicode": "mini-ü-🙂.txt",
        }
        for name in ["leaf.txt", *escaped.values()]:
            (root / name).write_bytes(b"start\nneedle\n")

        def check(key, argv, rc, stdout="", stderr="", stdin=""):
            proc = subprocess.run([exe, *argv], cwd=root, input=stdin.encode(),
                                  env={"LC_ALL": "C", "HOME": tmp, "TMPDIR": tmp},
                                  capture_output=True, timeout=5)
            if proc.returncode < 0:
                raise RuntimeError("unexpected abnormal exit")
            exact = (proc.returncode, proc.stdout, proc.stderr) == (
                rc, stdout.encode(), stderr.encode()
            )
            report["cases"][key] = {"argv": argv, "stdin": stdin, "rc": proc.returncode,
                                    "stdout": proc.stdout.decode(), "stderr": proc.stderr.decode(),
                                    "exact": exact}
            if not exact:
                report["failures"].append(key)

        check("zero", [], 2, stderr=usage)
        check("one", ["needle"], 0, "needle\n", stdin="start\nneedle\n")
        check("two", ["--files", "leaf.txt"], 0, "leaf.txt\n")
        check("missing", ["--files", "miss"], 2, stderr="sagrep: miss: No such file or directory\n")
        check("ordinary", ["-n", "--", "needle", "leaf.txt"], 0, "2:needle\n")
        # The pinned Linux JSON helper omits empty arguments. Detect count
        # mismatch before parsing even the first operand; never shift paths.
        check("empty-pattern", ["", "leaf.txt"], 2, stderr=lost)
        check("empty-after-barrier", ["-F", "--", "", "leaf.txt"], 2, stderr=lost)
        check("empty-path", ["needle", ""], 2, stderr=lost, stdin="do not consume\n")
        check("empty-list", ["--files", ""], 2, stderr=lost)
        check("empty-mixed", ["--files", "leaf.txt", "", "a space"], 2, stderr=lost)
        check("empty-twice", ["--files", "", ""], 2, stderr=lost)
        for key, name in escaped.items():
            check(key, ["--files", name], 0, name + "\n")
    print(json.dumps(report, ensure_ascii=False, sort_keys=True, indent=2))
    return int(bool(report["failures"]))


if __name__ == "__main__":
    raise SystemExit(main())
