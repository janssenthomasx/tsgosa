function observe(seed: number | null | undefined): void {
  let n: number | null | undefined = seed;
  let writes: number = 0;
  const a = (n &&= ++writes);
  const b = (n ||= ++writes);
  const c = (n &&= null);
  const d = (n ||= undefined);
  console.log(a, b, c === null, d === undefined, n === undefined, writes);
}
function shadowed(value: number | undefined): void {
  {
    let value: number | undefined;
    console.log(value ||= 5, value);
    console.log(value &&= 6, value);
  }
  console.log(value &&= 2, value);
  console.log(value ||= 3, value);
}
observe(0);
observe(4);
observe(null);
shadowed(undefined);
shadowed(8);
