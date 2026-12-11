function observe(seed: number): void {
  let value: number = seed;
  let count: number = 0;
  const selected = (value ||= ++count);
  console.log(selected, value, count);
}
observe(0);
observe(4);
observe(parseInt('not a number'));
