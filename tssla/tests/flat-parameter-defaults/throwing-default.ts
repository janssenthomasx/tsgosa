type Params = { first?: number; second?: number };
function fail(): number { console.log('first throws'); throw 42; }
function mustSkip(): number { console.log('should not run'); return 2; }
function explicit(): number { console.log('explicit argument'); return 9; }
function show({ first = fail(), second = mustSkip() }: Params, marker: number): void {
  console.log('body', first, second, marker);
}
try {
  show({}, explicit());
} catch {
  console.log('caught');
}
console.log('done');
