function count(fails: boolean): number {
  console.log(301);
  if (fails) throw 7;
  return 32;
}

function assign(fails: boolean): void {
  let value: number = 4294967299;
  try {
    const result = (value >>>= count(fails));
    console.log(result);
  } catch {
    console.log(302);
  }
  console.log(value);
}

assign(true);
assign(false);
