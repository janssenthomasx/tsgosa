function logged(marker: number, value: number): number {
  console.log(marker);
  return value;
}
function sum(leading: number, ...rest: number[]): number {
  return leading + rest[0] + rest[1] + rest.length;
}
console.log(sum(logged(1, 11), logged(2, 20), logged(3, 30)));
