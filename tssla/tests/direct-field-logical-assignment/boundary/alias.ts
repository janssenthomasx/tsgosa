function show(): void {
  const raw = { value: 0 };
  const box = raw;
  console.log(box['value'] ||= 3, raw.value);
}
show();
