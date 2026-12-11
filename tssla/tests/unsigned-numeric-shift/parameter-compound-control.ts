function shifted(value: number): number {
  const result = (value >>>= 2);
  console.log(value);
  return result;
}
console.log(shifted(128));
