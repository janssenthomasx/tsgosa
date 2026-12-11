let calls = 0;
function rhs(): number { calls += 1; return 3; }
function verify(): void {
  const record: { value?: number; keep: number } = { keep: 8 };
  const selected = record.value ?? rhs();
  console.log(selected, record.value, calls, record.keep);
  record.value = rhs();
  console.log(record.value, calls, record.keep);
}
verify();
