function choose(seed: number | null | undefined): void {
  let n: number | null | undefined = seed;
  let writes: number = 0;
  const first = (n ??= null);
  console.log(first === null, n === null);
  const second = (n ??= undefined);
  console.log(second === undefined, n === undefined);
  const third = (n ??= ++writes);
  const fourth = (n ??= ++writes);
  console.log(third, fourth, n, writes);
}
choose(undefined);
choose(0);
