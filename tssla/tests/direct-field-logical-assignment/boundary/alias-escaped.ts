type Box = { count: number };
function touch(box: Box): void { box.count = 0; }
function verify(): void {
  const raw: Box = { count: 4 };
  const copy: Box = raw;
  touch(raw);
  console.log((copy.count ||= 3), raw.count);
}
verify();
