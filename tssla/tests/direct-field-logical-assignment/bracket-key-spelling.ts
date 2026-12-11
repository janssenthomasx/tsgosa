function show(): void {
  const box: { '': number; other: boolean } = { '': 0, other: true };
  const result: number = (box[''] ||= 7);
  console.log(result, box[''], box.other);
}
show();

function numericSpelling(): void {
  const box: { '0': number; side: boolean } = { '0': 0, side: true };
  // This is a string key, not numeric-key coercion.
  const result: number = (box['0'] ||= 7);
  console.log(result, box['0'], box.side);
}
numericSpelling();
