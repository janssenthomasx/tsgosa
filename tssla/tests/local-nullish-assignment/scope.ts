function from(note: string): number { console.log(note); return 10; }
function scope(input: number | null | undefined): void {
  let active: number | null | undefined = input;
  {
    let active: number | null | undefined = undefined;
    console.log((active ??= from('inside RHS')), active);
  }
  console.log(active === null, active === undefined);
  const updated = (active ??= from('outside RHS'));
  console.log(updated, active);
}
scope(null);
scope(0);
function letSlots(): void {
  let optional: number | undefined;
  let present: number = 0;
  console.log(optional ??= 4, optional);
  console.log(present ??= from('must not run'), present);
}
letSlots();
