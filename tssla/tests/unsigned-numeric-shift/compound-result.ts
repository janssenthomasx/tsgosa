function observed(marker: number, value: number): number {
  console.log(marker);
  return value;
}

function assign(): void {
  let value = 4294967297;
  let distance = 32;
  const assigned = (value >>>= observed(101, distance++));
  console.log(value, assigned, distance);
  value = -1;
  const second = (value >>>= observed(102, 31));
  console.log(value, second);
}

assign();
