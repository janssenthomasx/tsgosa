function inspect(): void {
  const sample: { nil?: number | null; absent?: string; text: string; zero: number } = {
    text: "a\nb\t\\\"'\x42\u0063", nil: null, zero: 0,
  };
  console.log(sample.text);
  console.log(sample.text === "a\nb\t\\\"'Bc", sample.nil === null, sample.absent === undefined, sample.zero === 0);
}
inspect();
