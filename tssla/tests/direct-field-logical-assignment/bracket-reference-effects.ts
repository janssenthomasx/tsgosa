type Box = { value?: number; phase: number };

function writeThroughAlias(box: Box): number {
  console.log('RHS sees', box.value === undefined, box.phase);
  box.value = 20;
  box.phase += 1;
  return 7;
}

function failThroughAlias(box: Box): number {
  console.log('throwing RHS sees', box.value, box.phase);
  box.phase += 1;
  throw 9;
}

function verify(): void {
  const box: Box = { phase: 1 };
  const alias: Box = box;
  const written = (box['value'] ??= writeThroughAlias(alias));
  const kept = (box['value'] ||= writeThroughAlias(alias));
  console.log(written, kept, box.value, alias['value'], box.phase);
  try {
    const notReached = (box['value'] &&= failThroughAlias(alias));
    console.log('not reached', notReached);
  } catch {
    console.log('caught', alias.value, box['phase']);
  }
}
verify();
