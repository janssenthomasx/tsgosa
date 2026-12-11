function show(): void {
  let stored = 0;
  const box = {
    get value(): number { return stored; },
    set value(next: number) { stored = next; },
  };
  console.log(box['value'] ||= 3, stored);
}
show();
