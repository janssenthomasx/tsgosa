function show(date: Date): void {
  const boxed: any = date;
  console.log(typeof boxed, boxed, String(boxed));
}
show(new Date(0));
show(new Date(1));
show(new Date(NaN));
show(undefined as any);
show(null as any);
console.log(String(undefined), String(null));
