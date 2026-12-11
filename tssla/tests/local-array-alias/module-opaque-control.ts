function observe(values: number[]): number {
  return values.length;
}

const a: number[] = [];
a.push(1);
const alias = a;
const retained = (): number => alias.length;
alias.push(2);
console.log(observe(alias), retained(), a === alias, a.length, alias.length, a[1]);
