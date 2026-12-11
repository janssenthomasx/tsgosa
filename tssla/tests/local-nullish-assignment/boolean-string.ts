function booleanRhs(): boolean { console.log('boolean RHS'); return true; }
function stringRhs(): string { console.log('string RHS'); return 'fallback'; }
function check(input: boolean | null | undefined, label: string | null | undefined): void {
  let b: boolean | null | undefined = input;
  let s: string | null | undefined = label;
  const bv = (b ??= booleanRhs());
  const sv = (s ??= stringRhs());
  console.log(bv, b === false, sv, s === '');
}
check(false, '');
check(undefined, null);
check(null, undefined);
check(true, '你好');
