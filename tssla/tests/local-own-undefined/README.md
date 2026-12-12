# Own undefined in a closed local record

`Object.hasOwn` asks whether a key exists, not whether its value is
`undefined`. The compiler's optional scalar value slot intentionally does
not distinguish those two layouts. In this narrow profile, the front end
checks the literal's actual written keys, not just annotation membership,
before answering a direct literal-string `Object.hasOwn` query. Field values
and the existing optional slot encodings are unchanged.

The receiver is a directly named, nonescaping `const` with an explicit,
complete inline scalar record annotation and a plain data literal. The
closed region is one synchronous no-argument named function, called directly
by the standalone file, with read-only ordinary control and intrinsic
`Object.hasOwn` and `console.log` calls. Dynamic keys, aliases, property
writes, captures, partial literals, other presence APIs, and shadowed or
modified intrinsics are not promoted by this proof.

To run: `TSA_TSC=/path/to/typescript/bin/tsc SA_BIN=/path/to/sa node --test --test-concurrency=1 tssla/tests/local-own-undefined/run.mjs`.
The strict TypeScript and Node erasure lanes are independent. The native lane
uses the translator CLI, SA check and a real SA native binary, and compares raw
stdout, stderr, and exit status. Boundary tests assert the preexisting rejection
stage rather than counting it as native success.
