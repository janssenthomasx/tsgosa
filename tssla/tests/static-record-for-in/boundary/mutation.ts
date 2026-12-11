const record = { a: 1, b: 2 };
for (const key in record) {
  console.log(key);
  record.a = 3;
}
