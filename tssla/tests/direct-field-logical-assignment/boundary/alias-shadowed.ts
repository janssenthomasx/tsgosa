function verify(): void {
  const raw = { count: 0 };
  const copy = raw;
  {
    const copy = { count: 9 };
    console.log(copy.count);
  }
  console.log((copy.count ||= 3), raw.count);
}
verify();
