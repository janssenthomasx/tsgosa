function inspect(date: Date): void {
  const boxed: any = date;
  console.log(typeof boxed);
  console.log(boxed);
}
inspect(new Date(0));
inspect(new Date(1));
inspect(new Date(NaN));
inspect(undefined as any);
inspect(null as any);
console.log(String(undefined), String(null));
