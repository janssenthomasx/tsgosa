function showNumber(x: number | null | undefined): void {
  const text = x?.toString();
  console.log(typeof text, text === undefined, text === null, text ?? '<absent>');
}
function showBoolean(x: boolean | null | undefined): void {
  console.log(x?.toString() ?? '<absent>');
}
function showString(x: string | null | undefined): void {
  const text: string | undefined = x?.['toString']();
  console.log(typeof text, text === undefined, text === '', text ?? '<absent>');
}
showNumber(undefined);
showNumber(null);
showNumber(7);
showNumber(1.25);
showNumber(-3.5);
showNumber(0);
showNumber(-0);
showNumber(parseInt('not-a-number'));
showNumber(Infinity);
showBoolean(undefined);
showBoolean(null);
showBoolean(false);
showBoolean(true);
showString(undefined);
showString(null);
showString('');
showString('你好');
