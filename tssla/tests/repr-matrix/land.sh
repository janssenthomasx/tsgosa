#!/bin/bash
# land.sh -- one-command segment landing pipeline (repr-matrix segment):
# oracle id check -> nameset -> gate-0/negatives/prim -> oracle compare
# -> RESULT render -> checkpoint commit + push segment branch.
# Usage: land.sh <worktree> <segment-dir> <tag> <base-tag> <branch>
# Paths are parameters, not hard-coded (except oracle harness default,
# override with ORACLE_DIR). Never lands main; branch push only.
set -u
WT=${1:?worktree}; X=${2:?segment dir}; TAG=${3:?tag}
BASE=${4:?base tag}; BRANCH=${5:?branch}
O=${ORACLE_DIR:-/media/vdb/tssla-phase2/work/oracle}
TR=$WT/tssla/translate.mjs
export HOME=$X/home; mkdir -p "$HOME"
python3 "$(dirname "$0")/check-oracle-ids.py" "$O/remed-full.list" || \
  echo "WARN: oracle id duplicates (known m_ds/m_kruskal), compare by id"
bash "$X/driver-repr.sh" > "$X/driver-$TAG.log" 2>&1
tail -30 "$X/driver-$TAG.log"
grep -q ALL-DONE "$X/driver-$TAG.log" || { echo "driver incomplete"; exit 1; }
# RESULT render from driver evidence
{
  echo "# RESULT $TAG"
  echo "branch $BRANCH head $(cd "$WT" && git rev-parse HEAD)"
  echo "## nameset"; grep -A6 '=== nameset ===' "$X/driver-$TAG.log"
  echo "## gate0"; grep -A16 '=== gate0 ===' "$X/driver-$TAG.log"
  echo "## oracle"; cat "$X/oracle-compare.log"
} > "$X/RESULT-$TAG.md"
sha256sum "$X/RESULT-$TAG.md"
cd "$WT" && git add -A tssla/ && \
  git -c user.name=sunny -c user.email=sunny@local \
    commit -m "WIP $TAG: verification evidence (land.sh)" || true
bash -lc "
cat > /tmp/askpass.sh <<EOS
#!/bin/sh
echo \"\\\$GIT_TOKEN\"
EOS
chmod +x /tmp/askpass.sh
cd $WT && GIT_ASKPASS=/tmp/askpass.sh GIT_TERMINAL_PROMPT=0 git push origin $BRANCH
rm -f /tmp/askpass.sh
git remote set-url origin https://github.com/layola13/tsgosa.git
"
echo "land.sh done $(date +%H:%M:%S)"
