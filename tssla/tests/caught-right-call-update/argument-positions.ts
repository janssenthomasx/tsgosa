function left(fails: boolean): number {
  if (fails) throw 9;
  return 8;
}
function right(first: number, enabled: boolean, last: number): number {
  console.log(301, first, enabled, last);
  return first + last;
}
function inspect(fails: boolean): void {
  let value: number = 2;
  try {
    const sum: number = left(fails) + right((++value), true, value);
    console.log(302, sum);
  } catch {}
  console.log(303, value);
  try {
    const sum: number = left(fails) + right(value, false, (value++));
    console.log(304, sum);
  } catch {}
  console.log(305, value);
}
inspect(true);
inspect(false);
