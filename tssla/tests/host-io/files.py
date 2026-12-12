#!/usr/bin/env python3
"""Pinned Linux --files behavior on an isolated synthetic tree; no timing."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile


def pin(path, digest):
    path = path.resolve(strict=True)
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"digest mismatch for {path.name}")
    return path


CASES = {
    "explicit-file": (["leaf.txt"], 0, "leaf.txt\n"),
    "missing": (["no-file"], 2, ""),
    "empty": (["empty"], 1, ""),
    "mixed-good-first": (["leaf.txt", "no-file"], 2, "leaf.txt\n"),
    "mixed-good-last": (["no-file", "leaf.txt"], 2, "leaf.txt\n"),
    "single-dir": (["folder"], 0, "folder/leaf.txt\n"),
    "empty-then-file": (["empty", "leaf.txt"], 0, "leaf.txt\n"),
    "empty-then-missing": (["empty", "no-file"], 2, ""),
    "twice": (["leaf.txt", "leaf.txt"], 0, "leaf.txt\nleaf.txt\n"),
    "barrier": (["--", "-leaf"], 0, "-leaf\n"),
    "list-directory-mixed": (["folder", "no-file"], 2, "folder/leaf.txt\n"),
}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for tool in ("binary", "rg"):
        p.add_argument("--" + tool, required=True, type=Path)
        p.add_argument("--" + tool + "-sha256", required=True)
    a = p.parse_args()
    binary = pin(a.binary, a.binary_sha256)
    rg = pin(a.rg, a.rg_sha256)
    if a.rg_sha256 == a.binary_sha256:
        p.error("the reference cannot be used as the candidate")
    report = {"binary": a.binary_sha256, "rg": a.rg_sha256, "cases": {}, "special": {}}
    failures = []
    with tempfile.TemporaryDirectory(prefix="tsa-files-") as tmp:
        tree = Path(tmp)
        (tree / "empty").mkdir()
        (tree / "folder").mkdir()
        for name in ("leaf.txt", "folder/leaf.txt", "-leaf"):
            (tree / name).write_bytes(b"hello\n")

        def call(exe, args):
            r = subprocess.run([exe, *args], input=b"", cwd=tree, capture_output=True,
                               env={"LC_ALL": "C", "HOME": tmp, "TMPDIR": tmp}, timeout=5)
            if r.returncode < 0:
                raise RuntimeError("unexpected abnormal exit")
            return {"rc": r.returncode, "stdout": r.stdout.decode(), "stderr": r.stderr.decode()}

        ver = call(rg, ["--version"])
        if ver["rc"] or ver["stderr"] or not ver["stdout"].startswith("ripgrep 15.2.0 "):
            p.error("this reference matrix requires ripgrep 15.2.0")
        report["version"] = ver["stdout"].splitlines()[0]
        for name, (paths, rc, stdout) in CASES.items():
            argv = ["--files", *paths]
            ref, got = call(rg, argv), call(binary, argv)
            # rg includes its tool name and a platform-specific errno decoration.
            # Compare status and stdout verbatim; require a path-specific reason
            # on stderr, not byte equality between two different programs.
            if ref["rc"] != rc or ref["stdout"] != stdout or (
                not ("no-file:" in ref["stderr"] and "No such file or directory" in ref["stderr"])
                if rc == 2 else bool(ref["stderr"])
            ):
                raise ValueError(f"unexpected rg reference: {name}: {ref}")
            diagnostic = "sagrep: no-file: No such file or directory\n" if rc == 2 else ""
            if got != {"rc": rc, "stdout": stdout, "stderr": diagnostic}:
                failures.append(name)
            report["cases"][name] = {"argv": argv, "rg": ref, "actual": got}
        # An explicit non-regular path is outside this listing profile. Never
        # follow a symlink or open a FIFO to decide whether to print a name.
        (tree / "link").symlink_to("leaf.txt")
        os.mkfifo(tree / "pipe", 0o600)
        for name in ("link", "pipe"):
            got = call(binary, ["--files", name])
            if got != {"rc": 2, "stdout": "", "stderr": f"sagrep: {name}: cannot list path\n"}:
                failures.append(name)
            report["special"][name] = got
    report["failures"] = failures
    print(json.dumps(report, sort_keys=True, indent=2))
    return int(bool(failures))


if __name__ == "__main__":
    raise SystemExit(main())
