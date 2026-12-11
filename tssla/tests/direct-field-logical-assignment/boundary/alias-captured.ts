function verify(): void {
  const raw: { count: number } = { count: 0 };
  const copy = raw;
  const current = (): number => raw.count;
  console.log((copy.count ||= 3), current());
}
verify();
