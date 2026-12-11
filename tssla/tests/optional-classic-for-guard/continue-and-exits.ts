let updates = 0;
function tick(): number { updates += 1; return updates; }
type Box = { n?: number; word?: string };
function run(): void {
  const missing: Box = {};
  for (; missing.n && tick(); tick()) console.log('not reached on false');
  console.log('no calls', updates);

  const box: Box = { n: 2, word: 'present' };
  outer: for (; box.n && box.word; tick()) {
    for (let j: number = 0; j < 1; j += 1) {
      if (box.n === 2) {
        box.n = 1;
        continue outer;
      }
    }
    console.log('break', updates);
    break outer;
  }
}
function returned(): number {
  const box: Box = { n: 1, word: 'present' };
  for (; box.n && box.word; tick()) {
    return updates;
  }
  return -1;
}
run();
console.log('return', returned(), updates);
