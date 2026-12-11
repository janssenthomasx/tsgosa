type Values = { count?: number | null; ready?: boolean | null; text?: string | null };
function rhs(label: string): number { console.log(label); return 31; }

function show(): void {
  const left: Values = { count: 0, ready: false, text: '' };
  const zero = (left['count'] ??= rhs('unreachable zero'));
  const no = (left['ready'] ??= true);
  const empty = (left['text'] ??= 'unreachable empty');
  const holdZero = (left['count'] &&= rhs('unreachable falsy and'));
  console.log(zero, no, empty === '', holdZero);

  const right: Values = { count: parseInt('not numeric'), ready: null, text: undefined };
  const keepNaN = (right['count'] ??= rhs('unreachable NaN'));
  const replaceNaN = (right['count'] ||= rhs('replace falsy NaN'));
  const wasNull = (right['ready'] &&= true);
  const isFalse = (right['ready'] ??= false);
  const undef = (right['text'] ??= undefined);
  const placed = (right['text'] ||= 'done');
  console.log(Number.isNaN(keepNaN), replaceNaN, wasNull === null, isFalse, undef === undefined, placed);
  console.log(right.count, right.ready, right.text);
}
show();
