function observed(marker: number, value: number): number {
  console.log(marker);
  return value;
}

function assigned(): void {
  let value: number = 2147483648;
  let distance: number = 32;
  const next = (value >>= observed(101, distance++));
  console.log(value, next, distance);
  value = 4294967297;
  const second = (value >>= observed(102, 0));
  console.log(value, second);
}

assigned();
