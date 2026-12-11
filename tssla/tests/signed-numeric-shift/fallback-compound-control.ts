let moduleValue = 128;
console.log((moduleValue >>= 2), moduleValue);

function field(): void {
  const cell: { value: number } = { value: 128 };
  console.log((cell.value >>= 2), cell.value);
}
function parameter(value: number): void {
  console.log((value >>= 2), value);
}
function captured(): void {
  let value: number = 128;
  const observe = (): number => value;
  console.log((value >>= 2), observe());
}

field();
parameter(128);
captured();
