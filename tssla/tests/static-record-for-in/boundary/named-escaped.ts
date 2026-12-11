function enumerate(): void {
  const record = { entry: 1 };
  const alias = record;
  for (const key in record) console.log(key);
  console.log(record === alias);
}
enumerate();
