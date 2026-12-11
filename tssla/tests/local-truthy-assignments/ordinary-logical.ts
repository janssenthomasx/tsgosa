function effect(tag: string): number { console.log(tag); return 7; }
function observe(seed: number): void {
  const selected1 = seed && effect('plain and');
  const selected2 = seed || effect('plain or');
  console.log(selected1, selected2, seed);
}
observe(0);
observe(3);
observe(parseInt('not a number'));
