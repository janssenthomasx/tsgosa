function next(): number {
  console.log('number RHS');
  return 7;
}
function show(input: number | null | undefined): void {
  let n: number | null | undefined = input;
  const result = (n ??= next());
  if (result === 0) console.log('zero reciprocals', 1 / result, 1 / n);
  else console.log(result, n);
}
function parameter(n: number | null | undefined): void {
  console.log(n ??= next(), n);
}
show(undefined);
show(null);
show(0);
show(-1 / Infinity);
show(parseInt('not a number'));
show(Infinity);
parameter(undefined);
parameter(2);
