type Box = { count: number; flag: boolean };
function verify(): void {
  const raw: Box = { count: 1, flag: false };
  const copy: Box = raw;
  const distinct: Box = { count: 1, flag: false };
  console.log(raw === copy, raw === distinct);
  copy['count'] = 3;
  console.log(raw.count, copy.count, distinct.count, distinct.flag);
}
verify();
