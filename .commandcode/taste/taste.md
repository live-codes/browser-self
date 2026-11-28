# Taste

## Engineering approach

- When adding language support, prefers reusing an existing interpreter/runtime (including compiling it to WebAssembly) over writing a new interpreter from scratch; a from-scratch interpreter is out of scope unless explicitly requested. Confidence: 0.9
- When porting an existing implementation to another language, wants a faithful port ("almost the same") that preserves upstream semantics and includes a complete port of the original test suite, not a loose reimplementation. Confidence: 0.75
