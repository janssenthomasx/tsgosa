function mark(value: number): number { console.log(301, value); return value; }
function inspect(): void {
  const sample: { nil: number | null; first: number; second: number } = {
    second: mark(2), nil: null, first: mark(1),
  };
  console.log(sample.first === 1, sample.second === 2, sample.nil === null);
}
inspect();
