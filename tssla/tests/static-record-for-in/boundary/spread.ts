const source = { a: 1 };
for (const key in { ...source, b: 2 }) console.log(key);
