let starts = 0;
function initial(): number { starts += 1; return 1; }
type Box = { n?: number; word?: string };
function run(): void {
  const box: Box = { n: 3, word: 'present' };
  for (let i: number = initial(); box.n && box.word; i += 1) {
    box.n = (box.n ?? 0) - 1;
    if (i === 1) continue;
    console.log('body', i, box.n);
  }
  console.log('done', starts, box.n);
}
run();
