function enumerate(): void {
  const record = { entry: 1 };
  for (const key in record) {
    const current = (): string => key;
    console.log(current());
  }
}
enumerate();
