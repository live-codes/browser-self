# Brython instead of Pyodide?

Tested with **Brython 3.15.0** in Chromium against the same vendored
`pinneyja/self-interpreter` source.

## Short answer

Not as a drop-in, and not practically at this size. It can be made to run with
compatibility shims, but the full core is far too slow and PLY needs a patched
lexer.

## What worked

Brython 3.15 implements enough of the stdlib that the interpreter's own needs
are covered:

- `inspect.getfullargspec`, `inspect.getsourcelines`, `inspect.getsourcefile`
- function `__code__`, `co_argcount`, `co_firstlineno`
- `os.chdir`, `io.StringIO`, `contextlib.redirect_stdout`
- `enum`, `json`, `typing`

With the shims below, the real `parsing.Parser` imports, constructs, and parses
both `1 + 2` and a multi-line object literal. A numeric core subset bootstraps and
evaluates `1 + 2` to `SelfInteger 3`.

## What breaks, and the shims

### 1. PLY `_form_master_re` and Brython's `re.groupindex`

Brython's `re.Pattern.groupindex` contains an extra `ob_type` key whose value is
a JavaScript type:

```python
{'ob_type': <class 'GroupIndex'>, 'A': 1, 'B': 2, 'C': 3}
```

PLY 3.11 does `max(lexre.groupindex.values())`, which raises
`TypeError: '>' not supported between instances of 'int' and 'type'`. PLY's
broad `except` then splits the regex and recurses until the JS stack overflows.
Filtering non-integer group indices fixes it (about 25 lines).

### 2. `re.Match` has no `lastindex`

PLY's lexer uses `m.lastindex` to pick the rule that matched. Brython's `Match`
does not provide it, so the lexer fails with
`AttributeError: 'Match' object has no attribute 'lastindex'`.
A small proxy around compiled patterns can compute the matched group index.

### 3. Package layout

The repo uses implicit namespace packages. Brython's importer needs
`__init__.py` markers in `src/**` before `import parsing.Parser` resolves (it
otherwise hangs on the package fetch).

### 4. `open()` is a virtual filesystem

Brython's `open()` cannot read the served `self_files/*.self`. The core sources
must be supplied as data — the spike generated a 559 KB `self_core.py` module
containing the files — or fetched with an async loader.

## Measured result

| | Pyodide (CPython/WASM) | Brython |
| --- | --- | --- |
| Runtime | ~10 MB Pyodide distribution | ~1 MB Brython + stdlib |
| PLY | works unchanged | needs 2 `re` shims |
| Core file access | normal `open()` | must be bundled as data |
| Bootstrap (numeric subset) | ~1 s | **42–44 s** |
| Bootstrap (full core) | ~5 s | **did not finish in 5 min; tab wedged** |
| Run `1 + 2` | ~100 ms | worked after 44 s subset boot |

The full-core attempt included `string.self` (the largest core module and ~3.5 s
of the CPython bootstrap). The Brython tab stopped responding before it
completed, so this is not a usable playground runtime as-is.

## Recommendation

Stay on Pyodide for this proof of concept. If Brython becomes a hard
requirement, the work is:

1. Vendor a Brython-compatible PLY (the two `re` shims, or a rewrite of the
   lexer's match dispatch).
2. Generate/bundle the core `.self` files as importable data.
3. Add `__init__.py` markers.
4. Profile `string.self` specifically; parse/load it lazily or precompile it.
5. Re-check `inspect.getsourcelines`/`__code__` behaviour for every grammar file.

Even then, the 40× bootstrap slowdown versus CPython is likely a product
problem. A JavaScript port of the interpreter, or a small standalone WASM
runtime, is a better route if Pyodide's payload is the concern.
