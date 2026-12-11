function fail(which: string): number {
  console.log('throws', which);
  throw 42;
}
function observe(seed: number | null | undefined): void {
  let a: number | null | undefined = seed;
  let b: number | null | undefined = seed;
  try {
    const chosen = (a &&= fail('and'));
    console.log('and result', chosen);
  } catch {
    console.log('caught and', a);
  }
  try {
    const chosen = (b ||= fail('or'));
    console.log('or result', chosen);
  } catch {
    console.log('caught or', b);
  }
  console.log('after', a, b);
}
observe(null);
observe(0);
observe(3);
