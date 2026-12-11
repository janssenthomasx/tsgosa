function choose(label: string): number {
  console.log('number RHS', label);
  return 7;
}
function pair(label: string, result: number | null | undefined, value: number | null | undefined): void {
  if (result === 0 && value === 0) console.log(label, 1 / result, 1 / value);
  else console.log(label, result, value, result === null, result === undefined);
}
function observe(seed: number | null | undefined): void {
  let left: number | null | undefined = seed;
  let right: number | null | undefined = seed;
  const fromAnd = (left &&= choose('and'));
  pair('and', fromAnd, left);
  const fromOr = (right ||= choose('or'));
  pair('or', fromOr, right);
}
observe(undefined);
observe(null);
observe(0);
observe(-1 / Infinity);
observe(parseInt('not a number'));
observe(-4);
observe(Infinity);
