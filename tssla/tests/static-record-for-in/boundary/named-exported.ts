export function enumerate(): void {
  for (const key in { entry: 1 }) console.log(key);
}
enumerate();
