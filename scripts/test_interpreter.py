# Real runs of the vendored interpreter, from the same files the page bundles.
# Run from the repository root: python scripts/test_interpreter.py
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "vendor", "self"))

import playground


CASES = {
    "hello": {
        "source": "'Hello from Self!' printLine.",
        "output": "Hello from Self!\n",
        "result": "'Hello from Self!'",
    },
    "arithmetic": {
        "source": "1 + 2 * 3.",
        "result": "9",
    },
    "parenthesised": {
        "source": "(2 + 3) * 4.",
        "result": "20",
    },
    "object method": {
        "source": "(| x <- 2. y <- 3. sum = (| | x + y) |) sum.",
        "result": "5",
    },
    "iteration": {
        "source": "1 to: 5 Do: [|:i| i printLine].",
        "output": "1\n2\n3\n4\n5\n",
    },
    "fizzbuzz": {
        "source": """
1 to: 15 Do: [|:n|
  (n % 15 = 0) ifTrue: ['FizzBuzz' printLine] False: [
    (n % 3 = 0) ifTrue: ['Fizz' printLine] False: [
      (n % 5 = 0) ifTrue: ['Buzz' printLine] False: [n printLine]]].
].
""",
        "output": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz\n",
    },
    "recursion": {
        "source": "(| factorial: n = (| | n <= 1 ifTrue: [1] False: [n * (factorial: n - 1)]) |) factorial: 10.",
        "result": "3628800",
    },
    "multi expression": {
        "source": "1 + 2.\n3 + 4.",
        "result": "7",
    },
    "error": {
        "source": "1 + nope.",
        "error_contains": "not found",
    },
}

failures = 0
for name, case in CASES.items():
    answer = json.loads(playground.run(case["source"]))
    for key in ("output", "result"):
        if key in case and answer[key] != case[key]:
            failures += 1
            print(f"FAIL {name}: {key} expected {case[key]!r}, got {answer[key]!r}")
    if "error_contains" in case and case["error_contains"] not in answer["error"]:
        failures += 1
        print(f"FAIL {name}: error expected to contain {case['error_contains']!r}, got {answer['error']!r}")
    print(f"ok   {name}")

print()
print(f"{len(CASES) - failures}/{len(CASES)} cases passed")
sys.exit(1 if failures else 0)
