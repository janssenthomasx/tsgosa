function scalarSlots(): void {
  const nums: number[] = [0];
  nums[2] = 7;
  const flags: boolean[] = [false];
  const texts: string[] = [''];
  console.log(nums[0]?.toString(), nums[1]?.toString(), nums[2]?.toString(), nums[9]?.toString());
  console.log(flags[0]?.toString(), flags[9]?.toString());
  console.log(texts[0]?.toString() === '', texts[9]?.toString() === undefined);
}
scalarSlots();
