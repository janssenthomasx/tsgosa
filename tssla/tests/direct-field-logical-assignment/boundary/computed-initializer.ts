function show(): void {
  const box: { value: number } = { ['value']: 0 };
  console.log(box['value'] ||= 3, box.value);
}
show();
