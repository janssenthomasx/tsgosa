function enumerate(): void {
  const record = { local: 1 };
  for (const key in record) console.log(key);
}
enumerate();
