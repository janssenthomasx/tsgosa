type Panel = { count?: number; queued: boolean; name: string };
function verify(): void {
  const raw: Panel = { queued: false, name: '' };
  const copy: Panel = raw;
  const distinct: Panel = { queued: false, name: '' };
  console.log(raw === copy, copy !== distinct);

  const filled = (copy.count ??= 4);
  const queued: boolean = (copy['queued'] ||= true);
  const title: string = (copy.name ||= 'panel');
  const next = (raw.count &&= 5);
  console.log(filled, queued, title, next, raw.count, copy.count, raw.name, distinct.count);
}
verify();
