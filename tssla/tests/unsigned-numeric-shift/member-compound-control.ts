function section(): void {
  const cell: { value: number } = { value: 128 };
  const result = (cell.value >>>= 2);
  console.log(cell.value, result);
}
section();
