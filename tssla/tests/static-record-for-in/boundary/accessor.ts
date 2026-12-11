for (const key in { get value(): number { console.log('getter'); return 3; } }) console.log(key);
