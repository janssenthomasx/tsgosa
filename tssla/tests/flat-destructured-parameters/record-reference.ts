type Counter = { count: number };
const unannotated = { count: 3 };
function setCount(): boolean {
  console.log('second argument');
  unannotated.count = 8;
  return false;
}
function read({ count }: Counter, flag: boolean): void {
  console.log(count, flag);
}
read(unannotated, setCount());
