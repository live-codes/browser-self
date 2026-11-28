# @live-codes/self

Run **Self** in the browser or in Node, on a TypeScript implementation of the Self interpreter. It
is a port of **[`pinneyja/self-interpreter`](https://github.com/pinneyja/self-interpreter)** — no
Python, no Pyodide, no WebAssembly, and no server. The parser, object model, primitive methods,
headless GUI objects, and core Self world all run as JavaScript.

The ESM and IIFE bundles embed the core Self modules, so there is **no `baseUrl` and no asset
directory** to serve.

```bash
npm install @live-codes/self
```

```js
import { createInterpreter } from "@live-codes/self";

const runtime = await createInterpreter();

const result = await runtime.run(`
  'Hello from Self!' printLine.
  1 + 2.
`);

console.log(result.output); // "Hello from Self!\n"
console.log(result.result); // "3"
console.log(result.errors); // []
```

## In LiveCodes / a classic worker

The IIFE is self-contained and sets `self.selfTs`:

```js
importScripts("https://cdn.jsdelivr.net/npm/@live-codes/self@0.1.0/dist/self.global.js");

const runtime = await self.selfTs.createInterpreter();
const { output, errors, exitCode } = await runtime.run(code);

postMessage({ output, errors, exitCode });
```

The first boot prepares the core Self world (about 2–3 s in Chrome). The world is then warm; runs
after that are a few milliseconds. The world is shared by every `createInterpreter()` call in a realm,
and state persists between runs, as in a normal Self session.

## API

### `createInterpreter(options?)`

Returns a promise for an interpreter. The core world is bootstrapped once per realm; later calls
return handles to the same warm world.

| Option       | Meaning                                                                  |
| ------------ | ------------------------------------------------------------------------ |
| `onProgress` | `(value) => {}`, called with `0` and then `1` while the world is booted. |

| Member      | Meaning                                                                    |
| ----------- | -------------------------------------------------------------------------- |
| `ready`     | `true` once the world is booted.                                           |
| `version`   | The package version.                                                       |
| `run(code)` | Evaluate Self source. Calls are serialized. See below.                     |
| `dispose()` | Detach this handle. Further runs throw; the shared warm world stays alive. |

### `run(code, input?)`

| Field        | Meaning                                                                         |
| ------------ | ------------------------------------------------------------------------------- |
| `stdout`     | Everything the program printed. Self writes to stdout.                          |
| `stderr`     | Always empty in this runtime.                                                   |
| `output`     | `stdout` and `stderr` in write order, for parity with LiveCodes' other runners. |
| `errors`     | Empty on success. On failure, one message from the parser or interpreter.       |
| `exitCode`   | `0` on success, `1` on a parse/runtime error.                                   |
| `result`     | A concise printed value for the final expression, or `null` when it has none.   |
| `durationMs` | Wall clock for the run.                                                         |

`input` is accepted for API symmetry but ignored: the vendored core Self modules do not expose
stdin.

## Run the demo

```bash
npm install
npm run dev        # vp dev — open the printed URL
npm test           # 166 source tests
npm run test:bundle # 4 tests against the built ESM/IIFE artifacts
npm run typecheck  # tsc --noEmit
npm run check      # vp check — Oxfmt + Oxlint
npm run build      # demo only, into demo-dist/
```

Build the published package:

```bash
npm run build:package
# generates src/self/selfFiles.generated.ts
# writes dist/self.js, dist/self.global.js, dist/types/
```

The `dist/` artifacts are committed: a classic worker can only `importScripts()` a URL, and a
consumer should not need a bundler to get one. `npm run build:package` regenerates both bundles and
the declarations.

## What was ported

| Upstream Python                         | TypeScript                                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/parsing/Parser.py` (PLY)           | `src/self/parser.ts` — hand-written lexer + recursive-descent parser preserving the PLY grammar's precedence and SMALL/CAP keyword chaining |
| `src/parsing/nodes/**`                  | `src/self/ast.ts`                                                                                                                           |
| `src/interpreting/objects/**`           | `src/self/core.ts`                                                                                                                          |
| `src/interpreting/primitive_methods/**` | `src/self/primitives.ts`                                                                                                                    |
| `src/interpreting/printingutils/**`     | `src/self/printer.ts`, `src/self/config.ts`                                                                                                 |
| `src/interpreting/Interpreter.py`       | `src/self/interpreter.ts`                                                                                                                   |
| `self_files/**/*.self`                  | `src/self/self_files/**` (embedded via `?raw`)                                                                                              |
| `tests/**`                              | `tests/**` (Vitest)                                                                                                                         |

The original pytest suite is represented by **166 Vitest tests** across 11 files; related upstream
test functions are consolidated where one test exercises several assertions of the same behavior.
There are also four artifact tests (`test/bundle.test.mjs`) against the built bundles.

Coverage by upstream area:

- parser, precedence, comments, error cases, numbers/strings/escapes
- code, messages, resends, non-local returns
- objects, blocks, methods, slots, annotations
- primitive methods, `IfFail:` variants, `_RunScript`
- full bootstrapping suite (blocks, booleans, floats, lists, small ints, strings,
  sets/dictionaries, vectors)
- GUI objects and the outliner

## Notes on fidelity

- **The parser is hand-written** rather than a PLY port. It follows the same token rules and
  precedence, including the uppercase-keyword continuation rule, operator runs (`||`, `<--`, …),
  resends, and the `(| | …)` method literal form. A recursive-descent parser has no shift/reduce
  table, so the upstream conflict tests are represented by a conflict-shape test.
- **GUI objects are headless.** `SelfGUIObject`, `SelfContainer`, `SelfScrollableContainer`,
  `SelfCanvas`, buttons/labels/text inputs are implemented with a small in-memory widget model
  instead of Kivy. The upstream GUI tests (including the outliner) all pass; nothing renders.
- **Virtual filesystem.** `_RunScript` reads from an in-memory map generated from the raw `.self`
  imports. Tests can write and restore `test.self` through the same map.
- **Line endings** are normalized to `\n` when core Self files are read, as Python's text-mode
  `open()` would do.
- **Output capture.** `_StringPrint` and `_Print` append to an output buffer. `_StringPrint` writes raw
  text (no implicit newline), so Self's `print` + `'\n' print` (`printLine`) produces one newline.
- **Scheduler.** The trimmed core world has no process scheduler, so `createInterpreter` adds a
  minimal stopped `scheduler` object to the lobby. Without it, `String>>print` would fail while
  checking `scheduler isRunning`.
- Integers are JavaScript numbers. The tested small-integer range and 30-bit shift semantics are
  preserved; arbitrary-precision big integers are not implemented. `_CurrentTimeString` uses `Date`.
- Snapshots, the process scheduler, Morphic, and primitives outside the vendored core modules are out
  of scope, same as the Python proof of concept.

## Layout

```
src/index.ts             package API: createInterpreter / run / result types
src/main.ts              browser demo
index.html
src/style.css
src/self/
  messages.ts            error message templates
  errors.ts              SelfException / SelfParsingError
  ast.ts                 AST nodes and interpretation
  parser.ts              lexer + parser
  core.ts                objects, slots, primitive objects, lobby, headless GUI
  primitiveRegistry.ts   primitive dispatch table
  primitives.ts          primitive methods and IfFail wrappers
  interpreter.ts         interpreter + bootstrap
  printer.ts             object printer used by _Print/_ThrowError
  selfFiles.ts           in-memory core filesystem
  selfFiles.generated.ts generated raw imports (scripts/generate-self-files.mjs)
  output.ts              output capture
  parsingUtils.ts        escape helpers used by tests
scripts/                 self-file generation and esbuild package build
test/                    artifact tests for dist/self.js and dist/self.global.js
tests/                   166 source tests
src/self/self_files/     vendored core Self modules
dist/                    committed package bundles and declarations
demo-dist/               demo build output (ignored)
```

## License

MIT. The upstream interpreter's MIT notice is preserved in `LICENSE`; see
[`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
