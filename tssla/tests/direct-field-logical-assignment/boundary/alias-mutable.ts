function verify(): void {
  const raw = { count: 0 };
  let copy = raw;
  console.log((copy.count ||= 3), raw.count);
}
verify();
