const typed: { z: number; missing?: boolean; a: string } = { a: 'present', z: 3 };
for (const key in typed) console.log(key);
export {};
