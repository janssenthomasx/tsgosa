function show(String: (x: any) => string, date: Date): void {
  const boxed: any = date;
  console.log(String(boxed));
}
show((_: any): string => 'ordinary callback', new Date(0));
