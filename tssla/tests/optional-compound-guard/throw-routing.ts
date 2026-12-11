let trace: string = '';
function fails(): boolean { trace += 'X'; throw 42; }
function later(): number { trace += 'L'; return 4; }
type Box = { n?: number; text?: string };
function verify(): void {
  const absent: Box = { text: 'kept' };
  const present: Box = { n: 2, text: 'ok' };
  try {
    if (absent.n && fails()) console.log('not reached');
    console.log('did not call', trace);
    if ((present.n && fails()) || later()) console.log('not reached body');
    else console.log('not reached alternate');
  } catch {
    console.log('caught RHS', trace);
  }
  try {
    if (fails() && (present.text || later())) console.log('not reached');
    else console.log('not reached alternate');
  } catch {
    console.log('caught LHS', trace);
  }
  console.log('done', trace);
}
verify();
