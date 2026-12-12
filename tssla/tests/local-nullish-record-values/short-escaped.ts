function inspect(): void {
  const sample: { absent?: number; zero: number; flag: boolean; text: string } = {
    zero: 0, flag: false, text: "a\nb\t\\\"'\x42\u0063",
  };
  console.log(sample.absent === undefined, sample.zero === 0, sample.flag === false);
  console.log(sample.text.length, sample.text === "a\nb\t\\\"'Bc");
  console.log(sample.text);
}
inspect();
