type Box = { count: number };
function make(): Box { return { count: 0 }; }
function verify(): void {
  const raw = make();
  const copy = raw;
  console.log((copy.count ||= 3), raw.count);
}
verify();
