function text(): string { console.log('text default'); return 'default'; }
function halt(): number { console.log('number default'); throw 'stop'; }
function flag(): boolean { console.log('boolean default'); return false; }
function inspect(): void {
  const input: { enabled?: boolean; title?: string; count?: number } = {title: ''};
  let enabled = true, title = 'existing', count = 5;
  try {
    ({title = text(), count = halt(), enabled = flag()} = input);
  } catch {
    console.log('caught');
  }
  console.log(title, count, enabled);
}
inspect();
