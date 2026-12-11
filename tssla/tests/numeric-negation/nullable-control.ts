function negativeAfterDefault(value: number | null | undefined): void {
  const selected = value ?? 0;
  console.log(1 / -selected);
}
negativeAfterDefault(null);
negativeAfterDefault(undefined);
negativeAfterDefault(2);
