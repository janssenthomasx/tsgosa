function section(): void {
  let value: number = 128;
  const peek = (): number => value;
  const result = (value >>>= 2);
  console.log(peek(), result);
}
section();
