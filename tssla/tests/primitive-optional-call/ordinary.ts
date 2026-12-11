function ordinary(x: number, y: boolean, z: string): void {
  console.log(x.toString(), y.toString(), z.toString());
  console.log(x?.toString(), y?.toString(), z?.toString());
}
ordinary(0, false, 'plain');
console.log(String(null), String(undefined));
