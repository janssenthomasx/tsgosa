let calls = 0;
function right(): boolean { calls += 1; return true; }
type Box = { n?: number | null; word?: string | null };
function run(): void {
  const zero: Box = { n: 0, word: 'present' };
  do { console.log('zero body', zero.n, calls); } while (zero.n && right());
  const nil: Box = { n: null, word: null };
  do { console.log('null body', nil.n, nil.word); } while (nil.n || (nil.word && right()));
  console.log('end', calls);
}
run();
