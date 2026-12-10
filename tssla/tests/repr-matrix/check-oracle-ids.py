#!/usr/bin/env python3
"""Oracle list id-uniqueness check: remed-full.list has 169 lines but
167 unique ids (m_ds, m_kruskal duplicated) -- duplicated ids share a
results-<tag>/<id>.result path, so one verdict silently overwrites
the other. Run before trusting an oracle compare."""
import sys, collections

path = sys.argv[1] if len(sys.argv) > 1 else \
    '/media/vdb/tssla-phase2/work/oracle/remed-full.list'
ids = []
for line in open(path):
    parts = line.split()
    if len(parts) >= 2 and not line.startswith('#'):
        ids.append(parts[1])
dup = [i for i, n in collections.Counter(ids).items() if n > 1]
print(f'lines={len(ids)} unique={len(set(ids))} duplicates={sorted(dup)}')
sys.exit(1 if dup else 0)
