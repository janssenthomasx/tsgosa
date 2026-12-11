function verify(): void {
  const raw: { count: number } = { count: 0 };
  const copy = raw;
  Object.freeze(raw);
  try {
    copy.count ||= 3;
    console.log('not reached');
  } catch {
    console.log('caught', raw.count);
  }
}
verify();
