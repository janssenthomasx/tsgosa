function choose(n: number | undefined, b: boolean): number | boolean | undefined {
  return n && b;
}
function chooseOr(n: number | undefined, b: boolean): number | boolean {
  return n || b;
}
console.log(choose(undefined, true), choose(0, true), choose(3, false), choose(3, true));
console.log(chooseOr(undefined, false), chooseOr(0, true), chooseOr(3, false));
