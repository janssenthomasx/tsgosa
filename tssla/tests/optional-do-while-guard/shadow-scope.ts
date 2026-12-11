let tests = 0;
function again(): boolean { tests += 1; return tests === 1; }
type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 2, word: 'outer' };
  let visits: number = 0;
  do {
    const box: Box = { n: 0, word: 'inner' };
    console.log('body', box.n, box.word);
    visits += 1;
  } while (box.n && box.word && again());
  console.log('outside', box.n, box.word, visits, tests);
}
verify();
