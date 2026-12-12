function inspect(): void {
  const sample: { n?: number | null; absent?: number; zero: number } = { n: null, zero: 0 };
  console.log(sample.n === null, sample.n === undefined, sample.absent === undefined);
  console.log(sample.n ?? 3, sample.absent ?? 4, sample.zero ?? 5);
}
inspect();
