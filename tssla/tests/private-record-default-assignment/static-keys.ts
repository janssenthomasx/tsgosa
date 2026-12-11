type Data = { '': number; 'line-item'?: number; '数字'?: number };
function from(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(input: Data): void {
  let empty = 5, count = 6, last = 7;
  try {
    ({ '': empty = from(1), 'line-item': count = from(2), '数字': last = from(3) } = input);
  } catch {
    console.log('caught');
  }
  console.log(empty, count, last);
}
inspect({'': 0});
inspect({'数字': 42, 'line-item': 7, '': 15});
