function enumerate(record: { a: number }): void {
  for (const key in record) console.log(key);
}
enumerate({ a: 1 });
