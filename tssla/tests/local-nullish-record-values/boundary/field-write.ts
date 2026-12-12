function inspect(): void {
  const sample: { nil?: number | null; omitted?: number; zero: number } = { nil: null, zero: 0 };
  sample.nil = 4;
  console.log(sample.nil === 4);
}
inspect();
