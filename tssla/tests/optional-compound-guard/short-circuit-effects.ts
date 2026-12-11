let trace: string = '';
function first(): number { trace += 'L'; return 1; }
function second(): boolean { trace += 'R'; return true; }
function no(): string { trace += 'N'; return ''; }
type Box = { n?: number; text?: string };
function check(): void {
  const absent: Box = {};
  const present: Box = { n: 3, text: 'ok' };
  if (absent.n && second()) console.log('skip missed');
  if (present.text || no()) console.log('skip or', trace);
  if (first() && present.n && second()) console.log('both reached', trace);
  if (absent.n || no() || present.text) console.log('ordered or', trace);
  if (!(no() || absent.text)) console.log('leaf negation', trace);
  console.log('end', trace);
}
check();
