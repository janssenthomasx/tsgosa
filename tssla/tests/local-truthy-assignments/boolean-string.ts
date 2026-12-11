function flag(tag: string, result: boolean): boolean {
  console.log('bool RHS', tag);
  return result;
}
function text(tag: string): string {
  console.log('string RHS', tag);
  return 'new';
}
function observe(input: boolean | null | undefined, label: string | null | undefined): void {
  let b1: boolean | null | undefined = input;
  let b2: boolean | null | undefined = input;
  let s1: string | null | undefined = label;
  let s2: string | null | undefined = label;
  const a = b1 &&= flag('and', false);
  const b = b2 ||= flag('or', true);
  const c = s1 &&= text('and');
  const d = s2 ||= text('or');
  console.log(a, b, b1, b2, c, d, s1, s2);
}
observe(false, '');
observe(true, '0');
observe(undefined, null);
observe(null, undefined);
observe(false, '你好');
