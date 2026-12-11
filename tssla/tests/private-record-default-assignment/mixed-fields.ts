type Data = { count?: number; visible?: boolean; title?: string; required: number };
function titleValue(): string { console.log('title default'); return 'default'; }
function numberValue(n: number): number {
  console.log('number default', n);
  if (n === 2) throw 'stop';
  return n;
}
function booleanValue(): boolean { console.log('boolean default'); return false; }
function inspect(input: Data): void {
  let count = 99, visible = true, title = 'old', required = 50;
  try {
    ({title = titleValue(), required = numberValue(1), count = numberValue(2), visible = booleanValue()} = input);
    console.log('body');
  } catch {
    console.log('caught');
  }
  console.log(title === '', required, count, visible);
}
inspect({required: 15, title: ''});
inspect({title: '', visible: false, required: 27, count: 32});
