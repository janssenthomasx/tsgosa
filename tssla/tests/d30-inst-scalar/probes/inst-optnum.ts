class C {}
function f(x: number | undefined | null): void { console.log(x instanceof C); }
f(undefined); f(null); f(42);
