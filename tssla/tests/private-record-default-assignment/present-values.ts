type Data = { count?: number; title?: string; visible?: boolean };
function fallbackNumber(): number { console.log('number default'); throw 'wrong'; }
function fallbackString(): string { console.log('string default'); throw 'wrong'; }
function fallbackBoolean(): boolean { console.log('boolean default'); throw 'wrong'; }
function inspect(input: Data): void {
  let count = 90, title = 'old', visible = true;
  ({visible = fallbackBoolean(), title = fallbackString(), count = fallbackNumber()} = input);
  console.log(count, title === '', visible === false);
}
inspect({count: 0, title: '', visible: false});
