type RecordIn = { count: number; 'display-name': string };
const resource: RecordIn = { count: 1, 'display-name': 'item' };
const items: number[] = [10];
function recordArg(): RecordIn {
  console.log('record expression');
  return resource;
}
function arrayArg(): number[] {
  console.log('array expression');
  return items;
}
function later(): number {
  console.log('later argument');
  resource.count = 5;
  items[0] = 20;
  return 7;
}
function fallback(x: number): number {
  console.log('parameter default', x);
  return x + 1;
}
function render(this: void, _: string, { count: picked, 'display-name': label }: RecordIn,
  [head]: number[], marker: number, after: number = fallback(picked)): void {
  picked += 2;
  console.log(_, label, picked, head, marker, after);
}
render('first', recordArg(), arrayArg(), later());
console.log(resource.count, items[0]);
render('second', recordArg(), arrayArg(), later(), 40);
