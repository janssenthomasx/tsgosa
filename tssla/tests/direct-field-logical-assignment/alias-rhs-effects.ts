type Box = { count: number; witness: number };
function next(step: number): number { console.log('RHS', step); return 7; }
function fail(step: number): number { console.log('throwing RHS', step); throw 42; }
function verify(): void {
  const raw: Box = { count: 0, witness: 1 };
  const copy: Box = raw;

  const picked = (copy.count ||= (raw.witness += 1, raw.count = 20, next(raw.witness)));
  const kept = (copy.count ||= next(99));
  console.log(picked, kept, raw.count, copy.count, copy.witness);

  try {
    const skipped = (raw['count'] &&= (copy.witness += 1, fail(copy.witness)));
    console.log('not reached', skipped);
  } catch {
    console.log('caught', raw.count, copy.count, raw.witness, copy.witness);
  }
}
verify();
