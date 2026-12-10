class C {}
function f(x: Date): void { console.log(x instanceof C); }
f(new Date(0));
