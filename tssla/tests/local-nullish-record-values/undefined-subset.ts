function inspect(): void {
  const sample: { n?: number; absent?: number; zero: number } = { n: undefined, zero: 0 };
  console.log(sample.n === undefined, sample.n === null, sample.absent === undefined);
  console.log(sample.n ?? 3, sample.absent ?? 4, sample.zero ?? 5);
}
inspect();
