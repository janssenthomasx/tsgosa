function show(): void {
  const box: { value: number } = { value: 0 };
  const key = 'value';
  const result: number = (box[key] ||= 3);
  console.log(result, box.value);
}
show();
