type Box = { n?: number; word?: string };
function run(): number {
  const box: Box = { n: 2, word: 'ready' };
  outer: while (box.n && box.word) {
    for (let i = 0; i < 1; i += 1) {
      if ((box.n ?? 0) === 2) {
        box.n = 1;
        continue outer;
      }
    }
    return box.n ?? 0;
  }
  return -1;
}
console.log(run());
