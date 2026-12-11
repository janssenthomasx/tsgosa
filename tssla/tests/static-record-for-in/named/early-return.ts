function visits(stop: string, start: number): number {
  const record = { a: 1, b: 2, c: 3 };
  let count = start;
  for (const key in record) {
    count += 1;
    if (key === stop) return count;
  }
  return count;
}
console.log(visits('a', 0));
console.log(visits('c', 7));
console.log(visits('absent', -1));
