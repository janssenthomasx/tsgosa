function assign(): void {
  let value: number = 4294967299;
  const result = (value >>>= (value = 32));
  console.log(value, result);
  value >>>= (value = -32);
  console.log(value);
}

assign();
