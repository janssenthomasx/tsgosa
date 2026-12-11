function verify(): void {
  const raw = { count: 0 };
  const first = raw;
  const second = first;
  console.log((first.count ||= 3), second.count);
}
verify();
