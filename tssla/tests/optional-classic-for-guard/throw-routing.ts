let trace: string = '';
function begin(): number { trace += 'S'; return 1; }
function failInit(): number { trace += 'I'; throw 10; }
function failGuard(): boolean { trace += 'G'; throw 11; }
function failUpdate(): number { trace += 'U'; throw 12; }
function reached(): boolean { trace += 'R'; return true; }
type Box = { n?: number; word?: string };
function verify(): void {
  const box: Box = { n: 1, word: 'present' };
  try {
    for (let i: number = failInit(); box.n && reached(); i++) console.log('not reached', i);
  } catch {
    console.log('caught init', trace);
  }
  trace = '';
  try {
    for (let i: number = begin(); box.n && failGuard(); failUpdate()) console.log('not reached', i);
  } catch {
    console.log('caught guard', trace);
  }
  trace = '';
  try {
    for (let i: number = begin(); box.n && reached(); failUpdate()) {
      console.log('body', i, trace);
    }
  } catch {
    console.log('caught update', trace);
  }
}
verify();
