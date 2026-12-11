type Params = { first?: number; second?: number };
const stored: Params = {};
function firstDefault(seed: number): number {
  console.log('default first', seed);
  stored.second = 17;
  return seed + 2;
}
function secondDefault(first: number): number {
  console.log('default second', first);
  return first + 5;
}
function recordArg(): Params {
  console.log('record argument');
  return stored;
}
function defAfter(first: number): number {
  console.log('default later parameter', first);
  return first + 7;
}
function markArg(): number { console.log('explicit argument'); return 3; }
function report(seed: number, { first = firstDefault(seed), second = secondDefault(first) }: Params,
  mark: number, after: number = defAfter(first)): void {
  console.log(first, second, mark, after);
}
report(10, recordArg(), markArg());
report(0, { first: 0 }, markArg(), 100);
