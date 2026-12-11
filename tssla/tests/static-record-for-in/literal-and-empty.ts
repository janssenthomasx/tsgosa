for (const key in ({ beta: 2, alpha: 1, '2': 'number key' })) console.log(key);
for (const zero in {}) console.log('unreachable', zero);
console.log('after');
