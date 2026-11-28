# Self — TypeScript port

A full client-side port of **[`pinneyja/self-interpreter`](https://github.com/pinneyja/self-interpreter)**
to TypeScript, built with **[Vite+](https://viteplus.dev/)**. The Python
implementation is not used at runtime. There is no server, no upload, no
WebAssembly, and no Pyodide: the parser, object model, primitive methods,
headless GUI objects, and the Self core world all run as JavaScript in the
browser.

The original pytest suite was ported to Vitest and runs against the same
`self_files` core modules. The current suite is **166 tests** across 11 files;
related upstream test functions are consolidated where one test exercises several
assertions of the same behavior.

![Self TypeScript playground](screenshot.png)

## Run it

```bash
npm install
npm run dev        # vp dev — then open the printed URL
npm test           # vp test — 166 tests
npm run typecheck  # tsc --noEmit
npm run check      # vp check — Oxfmt + Oxlint
npm run build      # vp build
```

`npm run dev` boots the core Self world in the page (about 2–3 s in Chrome,
depending on the machine). Runs after boot are a few milliseconds.

## What was ported

| Upstream Python                         | TypeScript                                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/parsing/Parser.py` (PLY)           | `src/self/parser.ts` — hand-written lexer + recursive-descent parser preserving the PLY grammar's precedence and SMALL/CAP keyword chaining |
| `src/parsing/nodes/**`                  | `src/self/ast.ts`                                                                                                                           |
| `src/interpreting/objects/**`           | `src/self/core.ts`                                                                                                                          |
| `src/interpreting/primitive_methods/**` | `src/self/primitives.ts`                                                                                                                    |
| `src/interpreting/printingutils/**`     | `src/self/printer.ts`, `src/self/config.ts`                                                                                                 |
| `src/interpreting/Interpreter.py`       | `src/self/interpreter.ts`                                                                                                                   |
| `self_files/**/*.self`                  | `src/self/self_files/**` (Vite `?raw` imports)                                                                                              |
| `tests/**`                              | `tests/**` (Vitest)                                                                                                                         |

Test coverage by upstream area:

- parser, precedence, comments, error cases, numbers/strings/escapes
- code, messages, resends, non-local returns
- objects, blocks, methods, slots, annotations
- primitive methods, `IfFail:` variants, `_RunScript`
- full bootstrapping suite (blocks, booleans, floats, lists, small ints,
  strings, sets/dictionaries, vectors)
- GUI objects and the outliner

## Notes on fidelity

- **The parser is hand-written** rather than a PLY port. It follows the same
  token rules and precedence, including the uppercase-keyword continuation
  rule, operator runs (`||`, `<--`, …), resends, and the `(| | …)` method
  literal form. The upstream parser-conflict tests are represented by the
  conflict-shape test; a recursive-descent parser has no shift/reduce table.
- **GUI objects are headless.** `SelfGUIObject`, `SelfContainer`,
  `SelfScrollableContainer`, `SelfCanvas`, buttons/labels/text inputs are
  implemented with a small in-memory widget model instead of Kivy. The upstream
  GUI tests (including the outliner) all pass; nothing renders visually.
- **Virtual filesystem.** `_RunScript` reads from an in-memory map generated
  from the raw `.self` imports. Tests can write and restore `test.self`
  through the same map.
- **Line endings** are normalized to `\n` when core Self files are read, as
  Python's text-mode `open()` would do.
- **Output capture.** `_StringPrint` and `_Print` append to an output buffer
  used by the page. `_StringPrint` writes raw text (no implicit newline), so
  Self's `print` + `'\n' print` (`printLine`) produces one newline.
- **Scheduler.** The trimmed core world has no process scheduler, so the page
  adds a minimal stopped `scheduler` object to the lobby before running user
  code. Without it, `String>>print` would fail while checking
  `scheduler isRunning`.
- Integers are JavaScript numbers. The tested small-integer range and 30-bit
  shift semantics are preserved; arbitrary-precision big integers are not
  implemented. `_CurrentTimeString` uses the browser `Date`.
- Snapshots, the process scheduler, Morphic, and primitives outside the
  vendored core modules are out of scope, same as the Python proof of concept.

## Layout

```
index.html
src/main.ts              browser playground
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
  selfFiles.ts           ?raw core files + in-memory filesystem
  output.ts              output capture for the page
  parsingUtils.ts        escape helpers used by tests
tests/                   166 ported Vitest tests
src/self/self_files/     vendored core Self modules
```
