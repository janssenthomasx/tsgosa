type Box = { count?: number };
function fail(): number { console.log('throwing RHS'); throw 42; }
function show(): void {
  const box: Box = {};
  {
    const box: Box = { count: 8 };
    try {
      const value = (box.count ||= fail());
      console.log('kept', value, box.count);
    } catch { console.log('not expected'); }
  }
  try {
    const value = (box.count ??= fail());
    console.log('not expected', value);
  } catch {
    console.log('caught', box.count === undefined);
  }
  console.log('after', box.count === undefined);
}
show();
