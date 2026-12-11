type Box = { n?: number | null; word?: string | null };
let active: Box = { n: 0, word: 'unused' };
let calls = 0;
function clear(): boolean {
  calls += 1;
  active.n = undefined;
  active.word = null;
  return true;
}
function verify(): void {
  const box: Box = { n: 4, word: 'present' };
  active = box;
  do {
    console.log(box.n, box.word, box.n === undefined, box.word === null);
  } while (box.n && clear());
  console.log('calls', calls);
}
verify();
