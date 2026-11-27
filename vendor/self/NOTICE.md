# Third-party notices

## Self interpreter

- Source: <https://github.com/pinneyja/self-interpreter>
- Commit vendored: `ceb275c988627bdb79c2f5374a919df4eec677fa`
- License: MIT — see [LICENSE.txt](LICENSE.txt)
- Vendored at: `src/`, `self_files/`

`playground.py` and `kivy_stub.py` are additions for the browser demo. The
interpreter's bootstrap is reduced to core modules (no Kivy GUI modules), the
`_StringPrint` primitive is replaced so `print` does not append a newline, and
Kivy is replaced by import-time stubs. Upstream interpreter files are otherwise
unchanged.

## PLY 3.11

- Source: <https://github.com/dabeaz/ply>
- License: BSD 3-clause, Copyright (C) 2001-2020 David M. Beazley. The license
  text is in the source headers, e.g. `vendor/ply/__init__.py`.
- Vendored at: `vendor/ply/`

## Pyodide

Pyodide is not vendored. The page loads it from jsDelivr (pinned version
`v0.27.8`) and it is licensed under MPL-2.0:
<https://github.com/pyodide/pyodide/blob/main/LICENSE>.
