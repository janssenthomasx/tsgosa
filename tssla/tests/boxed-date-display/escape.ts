function consume(value: any): void {
  console.log(value);
}
function show(date: Date): void {
  const boxed: any = date;
  consume(boxed);
}
show(new Date(0));
