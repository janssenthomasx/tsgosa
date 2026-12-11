let reads = 0;
function right(): boolean { reads += 1; return true; }
type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 3, word: 'initial' };
  outer: do {
    const current: number = box.n ?? 0;
    if (current === 3) {
      box.n = 2;
      box.word = '';
      continue outer;
    }
    for (let i = 0; i < 1; i += 1) {
      if (current === 2) {
        box.n = 1;
        continue outer;
      }
    }
    console.log('body', current);
    box.n = 0;
  } while (box.n && (box.word || right()));
  console.log('end', box.n, reads);
}
run();
