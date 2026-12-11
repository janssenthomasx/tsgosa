function show(): void {
  const rows: number[] = [0, 2];
  const result: number = (rows['0'] ||= 7);
  console.log(result, rows[0], rows[1]);
}
show();
