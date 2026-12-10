#!/bin/bash
set -u
export HOME=/media/vdb/sunny/repr-matrix/home
mkdir -p "$HOME"
X=/media/vdb/sunny/repr-matrix
TR=/media/vdb/sunny/repr-wt/tssla/translate.mjs
O=/media/vdb/tssla-phase2/work/oracle
TAG=repr-fix
echo "driver start $(date +%H:%M:%S) load=$(cut -d' ' -f1 /proc/loadavg)"
# any nameset, serial
NS=/media/vdb/sunny/ptr-slot-fix
for f in $NS/nameset/*.ts; do
  id=$(basename $f .ts)
  bash "$O/run-item.sh" "$TR" "repr-nameset" tsa "$id" "$X" "$f" "$NS/nameset-goldens/$id.txt"
done
echo "=== nameset ==="; cat "$X/results-repr-nameset"/*.result | cut -f8 | sort | uniq -c
cat "$X/results-repr-nameset"/*.result | awk -F'\t' '$8!="OK"{print $1,$8,$4}'
echo "nameset done $(date +%H:%M:%S)"
# gate-0 + negatives + prim
G=$X/gate0; mkdir -p "$G"
bash "$O/run-item.sh" "$TR" "$TAG" gate0 F1 "$G" "$O/gate0/f1/main.ts" "$O/gate0/f1/golden.out"
bash "$O/run-item.sh" "$TR" "$TAG" gate0 F3 "$G" "$O/gate0/f3/main.ts" "$O/gate0/f3/golden.out"
bash "$O/run-item.sh" "$TR" "$TAG" gate0 F4 "$G" "$O/gate0/f4/main.ts" "$O/gate0/f4/golden.out"
bash "$O/run-item.sh" "$TR" "$TAG" gate0 F4-async "$G" "$O/gate0/f4/async_nodejs_docs.ts"
for id in 001 R01 R02 R03 R04 R05 R06 R07 R08; do
  bash "$O/run-item.sh" "$TR" "$TAG" neg "$id" "$G" "$O/gate0/neg/$id/main.ts"
done
export PATH=/tools/zig:$PATH SA_STD_DIR=/media/vdb/sci
SA=/media/vdb/sci/zig-out/bin/sa
node "$TR" "$O/gate0/f2/vendor-full/graph/prim.ts" "$G/prim.out.sa" > "$G/prim.tr.log" 2>&1
TRC=$?
if [ $TRC -ne 0 ]; then echo "prim tr=$TRC"; head -1 "$G/prim.tr.log";
else
  "$SA" build "$G/prim.out.sa" -o "$G/prim.out" > "$G/prim.build.log" 2>&1
  BRC=$?
  if [ $BRC -ne 0 ]; then echo "prim build rc=$BRC";
  else
    timeout 60 "$G/prim.out" > "$G/prim.got.txt" 2> "$G/prim.run.log"; RRC=$?
    echo "prim tr=0 build=0 run=$RRC sha=$(sha256sum "$G/prim.out.sa" | cut -d' ' -f1)"
  fi
fi
echo "=== gate0 ==="; cat "$G/results-$TAG"/*.result
echo "gate0 done $(date +%H:%M:%S)"
# oracle 169 serial
bash "$O/run-list.sh" "$TR" "$TAG" "$O/remed-full.list" 1 > "$X/oracle-run.log" 2>&1
echo "oracle done rc=$? $(date +%H:%M:%S)"
cp /media/vdb/sunny/ptr-slot-fix/compare-oracle.py "$X/compare-oracle.py"
python3 "$X/compare-oracle.py" ptrslot-fix "$TAG" > "$X/oracle-compare.log" 2>&1
cat "$X/oracle-compare.log"
echo ALL-DONE
