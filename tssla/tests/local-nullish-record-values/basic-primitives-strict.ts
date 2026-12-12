function inspect(): void {
  const n: number | null = null;
  const u: number | undefined = undefined;
  console.log(n === null, n === undefined, u === undefined, u === null);
  const zero: number = 0, no: boolean = false;
  console.log(n ?? 9, u ?? 8, zero ?? 7, no ?? true);
  console.log("tab\tline\nslash\\quote\"", "", true, false);
}
inspect();
