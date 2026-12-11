function marker(id: number, value: number): number {
  console.log(id);
  return value;
}

console.log(marker(201, 2147483648) >> marker(202, 1));
marker(203, 4294967295) >> marker(204, 32);
