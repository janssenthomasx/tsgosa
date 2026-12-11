let updates = 0;
function stop(): number { updates += 1; throw 7; }
type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 2, word: 'ready' };
  try {
    for (; box.n && box.word; stop()) {
      console.log('entered', box.n);
      box.n = (box.n ?? 0) - 1;
    }
    console.log('not reached');
  } catch {
    console.log('caught', box.n, updates);
  }
}
verify();
