function enumerate(): void {
  const record = { entry: 1 };
  for (const key in record) {
    console.log(key);
    record.entry = 2;
  }
}
enumerate();
