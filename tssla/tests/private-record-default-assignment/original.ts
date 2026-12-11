type Data = { count?: number; increase?: number; total?: number };
function get(n: number): number {
  console.log('default', n);
  if (n === 2) throw 'stop';
  return n;
}
function inspect(input: Data): void {
  let count = 4, increase = 5, total = 6;
  try {
    ({ count = get(1), increase = get(2), total = get(3) } = input);
    console.log('body');
  } catch (e) {
    console.log('caught');
  }
  console.log(count, increase, total);
}
inspect({});
inspect({total: 0, increase: 0, count: 0});
