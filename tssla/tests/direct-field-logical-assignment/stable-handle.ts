type Box = { count?: number; witness: number };
function update(box: Box): number {
  console.log('evaluate RHS', box.witness);
  box.count = 20;
  box.witness += 1;
  return 4;
}
function verify(): void {
  const box: Box = { witness: 1 };
  const alias: Box = box;
  const selected = (box.count ??= update(alias));
  console.log(selected, box.count, alias.count, box.witness);
  const kept = (box.count ??= update(alias));
  console.log(kept, alias.count, alias.witness);
}
verify();
