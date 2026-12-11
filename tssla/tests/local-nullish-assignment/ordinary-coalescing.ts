function fallback(): number { console.log('ordinary RHS'); return 7; }
function observe(n: number | null | undefined): void {
  const selected = n ?? fallback();
  console.log(selected, n);
}
observe(undefined);
observe(null);
observe(0);
observe(parseInt('not a number'));
