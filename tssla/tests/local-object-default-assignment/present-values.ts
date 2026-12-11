function fallbackNumber(): number { console.log('number default'); return 5; }
function fallbackString(): string { console.log('string default'); return 'wrong'; }
function fallbackBoolean(): boolean { console.log('boolean default'); return true; }
function inspect(): void {
  const input: { count?: number; title?: string; visible?: boolean } = {count: 0, title: '', visible: false};
  let count = 90, title = 'old', visible = true;
  ({visible = fallbackBoolean(), title = fallbackString(), count = fallbackNumber()} = input);
  console.log(count, title === '', visible === false);
}
inspect();
