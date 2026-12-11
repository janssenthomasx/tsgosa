function unsigned(value: number, distance: number): number {
  return value >>> distance;
}

console.log(unsigned(-1, 0));
console.log(unsigned(4294967297, 0));
console.log(unsigned(9, 32));
console.log(unsigned(-1, 31));
