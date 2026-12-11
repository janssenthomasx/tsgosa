function numberRhs(): number { console.log('and RHS'); return 5; }
function titleRhs(): string { console.log('title RHS'); return 'shown'; }
function verify(): void {
  const options: { prefix: string; count: number; armed: boolean; title: string } =
    { prefix: 'unmodified', count: 0, armed: false, title: '' };
  const first: number = (options.count ||= 3);
  const next: number = (options.count &&= numberRhs());
  const oldTitle: string = (options.title ??= titleRhs());
  const title: string = (options.title ||= titleRhs());
  const oldArmed: boolean = (options.armed &&= true);
  const armed: boolean = (options.armed ||= true);
  console.log(first, next, oldTitle === '', title, oldArmed, armed);
  console.log(options.prefix, options.count, options.armed, options.title);
}
verify();
function inferred(): void {
  const data = { value: 0, keep: 'unchanged' };
  const selected: number = (data.value ||= 2);
  console.log(selected, data.value, data.keep);
}
inferred();
