function inspect(values: number[]): void {
  for (const n of values) console.log('array', n);
}
function tuple(values: [number, number]): void {
  for (const n of values) console.log('tuple', n);
}
inspect([]);
inspect([0, 7]);
tuple([2, 4]);
