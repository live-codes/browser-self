# Self in the browser: VM-to-WASM findings

## The question

Can Self run client-side in the same shape as the other `browser-*` experiments —
compile a compiler/runtime to WebAssembly, load it in a page or worker, run user
code? The alternative was an interpreter, but a from-scratch interpreter was
explicitly out of scope.

## What already exists

A GitHub search for `language:self` (40 repositories) turns up:

| Project | What it is | Browser/WASM today |
| --- | --- | --- |
| [`russellallen/self`](https://github.com/russellallen/self) | The official Self VM and world (C++, Self) | No |
| [`AdamSpitz/klein`](https://github.com/AdamSpitz/klein) | A Self VM written in Self | No — needs an existing Self |
| [`pinneyja/self-interpreter`](https://github.com/pinneyja/self-interpreter) | An educational Self interpreter in Python (MIT) | Not yet, but Python runs in WASM via Pyodide |
| libraries/apps (`SelfBatteries/*`, demos) | Self code, not runtimes | No |

There is no existing browser or WASM Self VM. The 2024.1 release has no binary
assets (the API returns an empty `assets` array); prebuilt `Self` binaries are
published separately for Linux/BSD, not as WASM.

## What the official VM would require

The VM is not a portable interpreter with a WASM target that can simply be
selected. Relevant facts from the checked-out source:

### 1. It is a 32-bit, multi-architecture JIT

- `vm/src/CMakeLists.txt` always includes an architecture backend:
  `i386`, `ppc`, or `sparc` (`SRC_${platform_processor}`), plus
  `any/fast_compiler`, `any/sic`, `any/asm`, and `any/zone`.
- `vm/cmake/linux.cmake` builds with `-m32`, requires Threads, and enables X11;
  `vm/cmake/dependencies.cmake` requires ncurses and (optionally) X11/Xft.
- `docs/handbook/build.rst` states: "Self is a 32bit program at the moment, so
  you will need all libraries in 32bit versions" and lists 32-bit
  X11/ncurses packages.
- The build defines `FAST_COMPILER` and `SIC_COMPILER` (`vm/cmake/setup.cmake`)
  and compiles arch-specific code generators, assemblers, trapdoors, and
  executable-code zones. On Linux it explicitly passes `-fno-omit-frame-pointer`,
  `-fno-stack-protector`, and `-fno-delete-null-pointer-checks`; the comments say
  frames are inspected and that the null-pointer flag is "critical".

### 2. It depends on native OS mechanisms

The Unix layer installs handlers for `SIGSEGV`, `SIGILL`, `SIGFPE`, `SIGBUS`,
`SIGALRM`, `SIGVTALRM`, `SIGIO`, and others; uses `sigaction`/`setitimer`;
uses `ioctl`/termios for the terminal; `mmap`/`sbrk`/`valloc` in the allocator;
`dlopen` for dynamic linking; and `OS::make_memory_executable` for generated
code. It also relies on the C stack for Self frames and continuations.

Emscripten/WASM has no x86 code generation, no POSIX signals, no `fork`/`dlopen`,
and cannot make generated machine code executable. The VM's design assumes all of
these.

### 3. An interpreter-only build is not a portable fallback

There is a real interpreter (`vm/src/any/interpreter/`), and
`vm/src/any/runtime/shell.cpp` does:

```c++
# if defined(FAST_COMPILER) || defined(SIC_COMPILER)
# else
  Interpret = true; // no compiler!
# endif
```

So defining neither compiler is an anticipated configuration. It is not enough to
port, though:

- `vm/src/any/runtime/frame.cpp` says `if (Interpret) fatal("Interpreter does not
  work on OSX")` — the interpreter is known to be platform/output-format
  sensitive.
- `vm/src/i386/runtime/runtime_i386.hh` defines
  `inline void* save1Arg(void*) { fatal("unimp intel"); return 0; }`.
- The interpreter allocates its state with `alloca` and still goes through
  `save1Arg` / `switchToVMStack` / `InterpreterLookup_cont` for sends and stack
  switching (`vm/src/any/interpreter/interpreter.cpp`). Those are native
  continuations, not portable C calls.
- Stack walking, GC root scanning, return addresses, and trapdoors are written
  against the native frame layout. A WASM backend would need a new frame format
  and equivalents for each of these.

### 4. The compiler is in the world, not in the VM binary

Self's compiler is written in Self and lives in the object world. The VM binary
boots from a world snapshot, or creates a minimal world and runs
`objects/worldBuilder.self` to read the core modules. The handbook's world-build
instructions are: start `Self`, optionally `_Spy: true`, then
`'worldBuilder.self' _RunScript`. That means a WASM port still needs either:

- a compatible snapshot and the VM's precise memory/object layout, or
- a working VM enough to bootstrap the world from source.

Neither is a small "compile it" step.

## Verdict

Compiling the official Self VM to WebAssembly is a VM-porting project, not a
proof-of-concept compile. The blocking work is not a build flag; it is a new
architecture backend: frame format, stack switching/NLR, GC root maps,
object/code zones, a replacement for signals/timers, and a world snapshot. That
is a different order of effort from the Janet/COBOL/Racket-style ports where an
existing interpreter/compiler is a clean C/C++ program with a WASI path.

## Options considered

| Option | Semantics | Effort | Browser cost | Verdict |
| --- | --- | --- | --- | --- |
| Official VM → WASM | Exact | Very high (new VM backend) | — | Not for a POC |
| Official VM under v86 | Exact | Medium (build/boot 32-bit Linux image, world) | ~15–60 s boot, large payload | Fidelity fallback, not implemented here |
| `pinneyja/self-interpreter` on Pyodide | Core Self (educational interpreter) | Low (existing code + small adapter) | ~10 MB Pyodide, ~5–10 s boot | **Used for this POC** |
| Write a new interpreter in JS | Subset/approximate | High | Small | Explicitly out of scope |

The Python interpreter is MIT, already reads the original core `.self` modules,
and exposes a small `Parser` + `Interpreter` API. Running it on CPython/WASM gives
a working, fully client-side Self today, while keeping the door open to a native
JS/WASM port later.

## What would change the verdict

- Someone publishes an interpreter-only Self VM with a portable C frame/GC layer
  and no signals/JIT. Then a WASM build becomes a normal port.
- A self-contained Self snapshot plus a VM that can run it under WASI appears.
- A maintainer accepts the work of adding a WASM architecture backend upstream.

Until then, the Python interpreter on Pyodide is the practical no-server path.

## References checked

- `vm/CMakeLists.txt`, `vm/cmake/setup.cmake`, `vm/cmake/linux.cmake`,
  `vm/cmake/dependencies.cmake`
- `vm/src/CMakeLists.txt`
- `vm/src/any/runtime/shell.cpp`, `frame.cpp`
- `vm/src/any/interpreter/interpreter.cpp`, `interpreter.hh`
- `vm/src/i386/runtime/runtime_i386.hh`, `runtime_asm_gcc_i386.S`
- `vm/src/unix/os/sig_unix.cpp`, `itimer_unix.cpp`, `os_unix.cpp`,
  `unixPrims.cpp`
- `vm/src/any/memory/universe.cpp`
- `docs/handbook/build.rst`
- GitHub API: releases for `russellallen/self`, repository search `language:self`
- `pinneyja/self-interpreter` README and source
