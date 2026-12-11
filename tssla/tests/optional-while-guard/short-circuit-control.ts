let reads = 0;
function right(): boolean { reads += 1; return true; }
type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 4, word: 'skip first RHS' };
  outer: while (box.n && (box.word || right())) {
    const current: number = box.n ?? 0;
    box.n = current - 1;
    if (current === 4) {
      box.word = '';
      continue outer;
    }
    if (current === 3) continue;
    if (current === 1) break outer;
    console.log('body', current);
  }
  console.log('end', box.n, reads);
}
run();
