let trace: string = '';
function right(): boolean {
  trace += 'R';
  if (trace === 'RR') throw 47;
  return trace === 'R';
}
function failLeft(): boolean { trace += 'L'; throw 52; }
type Box = { n?: number; word?: string };
function show(): void {
  const box: Box = { n: 2, word: 'present' };
  try {
    do { console.log('body before RHS', trace); } while (box.n && right() && box.word);
    console.log('not reached');
  } catch {
    console.log('caught RHS', trace);
  }
  try {
    do { console.log('body before LHS', trace); } while (failLeft() || box.word);
  } catch {
    console.log('caught LHS', trace);
  }
}
show();
