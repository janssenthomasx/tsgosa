function observed(): number { console.log(401); return 3; }
function inspect(): void {
  const sample: { n?: number | null; missing?: boolean; count: number } = { n: null, count: observed() };
  console.log(sample.n === null, sample.count === 3);
}
inspect();
