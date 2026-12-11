const values: string[] = ['first', '', 'last'];
const d: string | undefined = undefined;
function logWith(sep?: string): void {
  console.log(values.join(sep));
}
console.log(values.join());
console.log(values.join(d));
logWith(undefined);
logWith(null as any);
logWith('undefined');
logWith('');
console.log(String(undefined), String(null));
const empty: number[] = [];
console.log('[' + empty.join() + ']');
