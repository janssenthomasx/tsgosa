function inspect(): void {
  const sample: { nil: number | null; zero: number } = { nil: null, zero: 0 };
  console.log(sample.nil === null, sample.nil === undefined, sample.nil ?? 6, sample.zero ?? 7);
}
inspect();
