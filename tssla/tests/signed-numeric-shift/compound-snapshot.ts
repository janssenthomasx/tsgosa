function inspect(): void {
  let value: number = 2147483650;
  const assigned = (value >>= (value = 32));
  console.log(value, assigned);
  value = 4294967299;
  value >>= (value = -32);
  console.log(value);
}
inspect();
