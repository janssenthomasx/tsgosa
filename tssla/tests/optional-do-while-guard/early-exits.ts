let checks = 0;
function touched(): boolean { checks += 1; return false; }
type Gate = { n?: number };
function returned(): number {
  const gate: Gate = { n: 1 };
  do { return 4; } while (gate.n && touched());
  return 0;
}
function broken(): void {
  const gate: Gate = { n: 1 };
  outer: do {
    for (let i = 0; i < 1; i += 1) break outer;
  } while (gate.n && touched());
  console.log('after break', checks);
}
console.log('returned', returned(), checks);
broken();
