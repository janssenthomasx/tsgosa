function fail(): number { console.log('throws'); throw 42; }
function tryIt(input: number | null | undefined): void {
  let value: number | null | undefined = input;
  try {
    const result = (value ??= fail());
    console.log('result', result);
  } catch {
    console.log('caught', value);
  }
  console.log('after', value);
}
tryIt(undefined);
tryIt(0);
