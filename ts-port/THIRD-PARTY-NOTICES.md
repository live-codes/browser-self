# Third-party notices

This package is MIT (see `LICENSE`). The interpreter is a TypeScript port of
[`pinneyja/self-interpreter`](https://github.com/pinneyja/self-interpreter), which is MIT.

## `pinneyja/self-interpreter`

**MIT** — Copyright (c) 2022 AUTHORS.

The upstream project supplied the parser and object-model design, the primitive behavior, the
`self_files` core Self modules, and the pytest suite that this package's tests were ported from.
Its license text is reproduced in `LICENSE`.

## Self core modules

The files under `src/self/self_files/` are the core Self modules vendored from the upstream
interpreter. They are data interpreted at run time, and are embedded as text in the ESM/IIFE
bundles so the package has no runtime assets to fetch.

The Self language and its original environment are from the Self project
([selflanguage.org](https://selflanguage.org/)). The upstream interpreter's MIT grant covers the
copy it distributes.

## Bundled JavaScript

`dist/self.js` and `dist/self.global.js` contain only this package's own TypeScript code and the
vendored Self modules. No third-party JavaScript runtime is bundled, and nothing is fetched at run
time.
