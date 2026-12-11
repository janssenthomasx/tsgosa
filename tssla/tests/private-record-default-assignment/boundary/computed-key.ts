type Data = { a?: number };
function from(n: number): number { return n; }
function inspect(input: Data): void {
  let a = 4;
  ({['a']: a = from(1)} = input);
  console.log(a);
}
inspect({});
