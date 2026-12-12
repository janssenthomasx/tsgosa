function check(value: { nil?: number | null; omitted?: number; zero: number }): boolean {
  return value.nil === null;
}
function inspect(): void {
  const sample: { nil?: number | null; omitted?: number; zero: number } = { nil: null, zero: 0 };
  console.log(check(sample));
}
inspect();
