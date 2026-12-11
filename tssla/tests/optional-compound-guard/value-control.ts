let calls = 0;
function next(): number { calls += 1; return 9; }
function observe(a: number, b: number): void {
  const left: number = (a && next());
  const right: number = (b || next());
  console.log(left, right, calls);
  if (a && b) console.log('both');
}
observe(0, 3);
observe(2, 0);
observe(2, 3);
