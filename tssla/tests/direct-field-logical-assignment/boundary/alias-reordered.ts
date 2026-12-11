function verify(): void {
  const raw: { count: number; flag: boolean } = { count: 0, flag: false };
  const copy: { flag: boolean; count: number } = raw;
  console.log((copy.count ||= 3), raw.count);
}
verify();
