type Options = { count?: number | null; armed?: boolean | null; title?: string | null };
function show(): void {
  const missing: Options = {};
  const falsy: Options = { count: null, armed: false, title: '' };
  const other: Options = { count: parseInt('not numeric'), armed: true, title: '0' };
  const a = (missing.count ??= null);
  const b = (missing.count &&= 11);
  const c = (missing.count ??= undefined);
  const d = (missing.count ??= 12);
  const e = (missing.armed ||= false);
  const f = (missing.title ??= '中文');
  console.log(a === null, b === null, c === undefined, d, e, f);
  console.log(missing.count, missing.armed, missing.title);
  console.log(falsy.count ||= 7, falsy.armed ??= true, (falsy.title ??= 'unused') === '');
  const keepNaN = (other.count ??= 8);
  const replaceNaN = (other.count ||= 9);
  const keepTruthy = (other.title ||= 'unused');
  console.log(Number.isNaN(keepNaN), replaceNaN, keepTruthy, other.count);
}
show();
