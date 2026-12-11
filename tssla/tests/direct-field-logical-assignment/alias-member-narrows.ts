type Box = { count?: number | null; seen?: string | null; note: boolean };
function verify(): void {
  const raw: Box = { count: 7, seen: 'start', note: true };
  const copy: Box = raw;

  if (raw.count) {
    const got = (copy['count'] &&= undefined);
    console.log(got === undefined, raw.count, raw.count === undefined, raw.count ?? 6);
  }
  if (copy.seen) {
    const got = (raw.seen &&= null);
    console.log(got === null, copy.seen, copy.seen === null, copy.seen ?? 'fallback');
  }
  raw.count = 9;
  if (copy.count) {
    raw['count'] = undefined;
    console.log(copy.count, copy.count === undefined, copy.count ?? 9);
  }
  console.log(raw.note, copy.note);
}
verify();
