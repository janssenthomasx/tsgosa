function show(): void {
  const box: { '0': number; side: boolean } = { '0': 0, side: true };
  const result: number = (box[0] ||= 7);
  console.log(result, box['0'], box.side);
}
show();
