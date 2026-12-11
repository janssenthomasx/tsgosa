let passes = 0;
let trace: string = '';
function guard(): boolean {
  passes += 1;
  trace += 'R';
  if (passes === 2) throw 47;
  return passes < 3;
}
function failFirst(): boolean { trace += 'L'; throw 52; }
type Gate = { n?: number; text?: string };
function verify(): void {
  const absent: Gate = {};
  const present: Gate = { n: 1, text: 'present' };
  try {
    while (absent.n && guard()) console.log('not reached');
    console.log('not called', passes);
    while (present.n && guard() && present.text) console.log('body', passes);
    console.log('not reached after RHS throw');
  } catch {
    console.log('caught RHS', passes, trace);
  }
  try {
    while (failFirst() || present.text) console.log('not reached');
  } catch {
    console.log('caught LHS', trace);
  }
}
verify();
