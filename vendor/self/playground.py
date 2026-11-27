"""Browser-facing harness around the existing Self interpreter.

The interpreter itself is `pinneyja/self-interpreter` (MIT); this module only
prepares a headless environment for it, runs a whole editor buffer, and returns
a JSON result the page can render.  No Self is interpreted here.
"""

import io
import json
import os
import sys
import traceback
from contextlib import redirect_stdout

_HERE = os.path.dirname(os.path.abspath(__file__))
for _path in (_HERE, os.path.join(_HERE, "src"), os.path.join(_HERE, "vendor")):
    if _path not in sys.path:
        sys.path.insert(0, _path)
os.chdir(_HERE)

# The interpreter imports its Kivy widget classes eagerly; the playground does
# not expose the GUI, so install the headless stubs before anything else.
import kivy_stub

kivy_stub.install()

from parsing.Parser import Parser
from parsing.SelfParsingError import SelfParsingError
from interpreting.Interpreter import Interpreter
from interpreting.objects.SelfException import SelfException
from interpreting.primitive_methods.PrimitiveDictionary import primitive_dict


# Core modules only. The upstream bootstrap also loads its Kivy GUI modules;
# nothing they define is needed to evaluate Self expressions.
_BOOTSTRAP_FILES = [
    "bootstrap", "rootTraits", "nil", "boolean", "block", "smallInt", "integer",
    "defaultBehavior", "integerIteration", "number", "collector", "collection",
    "list", "vector", "indexable", "string", "float", "setAndDictionary",
]

_parser = None
_interpreter = None


def _string_print(receiver, argument_list):
    """Self's print emits exactly the string, with no newline."""
    sys.stdout.write(str(receiver.get_value()))
    return receiver


def _define_scheduler():
    # The upstream bootstrap omits the scheduler, and String>>print consults it.
    # A stopped scheduler makes print fall back to the primitive.
    _interpreter.interpret(_parser.parse(
        "lobby _AddSlots: (| scheduler = (| parent* = lobby. isRunning = (| | false) |) |)."
    ))


def _load_core():
    for name in _BOOTSTRAP_FILES:
        path = os.path.join(_HERE, "self_files", name + ".self")
        with open(path, "r", encoding="utf-8") as core_file:
            _run_script(core_file.read())


def initialize():
    """Boot the Self world once. Returns a small report for the page."""
    global _parser, _interpreter
    if _interpreter is not None:
        return {"ok": True, "already": True}

    primitive_dict["_StringPrint"] = _string_print

    _parser = Parser()
    _interpreter = Interpreter()
    _load_core()
    _define_scheduler()
    return {"ok": True, "already": False}


def _run_script(source):
    """Run a buffer of expressions, accumulating lines until they parse.

    This mirrors the interpreter's own `_RunScript` primitive: one expression
    per parse, with continuation lines joined. Blank lines are skipped.
    """
    lines = [line for line in source.splitlines() if line.strip() != ""]
    if not lines:
        return None

    current = ""
    start_new_expression = False
    result = None
    index = 0
    while index < len(lines):
        line = lines[index]
        if start_new_expression:
            current = line
        else:
            current += " " + line
            start_new_expression = True

        try:
            tree = _parser.parse(current)
            if tree is not None:
                result = _interpreter.interpret(tree)
            start_new_expression = True
        except SelfParsingError:
            if index == len(lines) - 1:
                raise
            start_new_expression = False
        index += 1
    return result


def _print_string(value):
    if value is None:
        return ""
    try:
        text = value.pass_unary_message("printString")
        return str(text.get_value())
    except Exception:
        return ""


def run(source):
    """Interpret `source`; return JSON: {output, error, result}."""
    initialize()
    output = io.StringIO()
    error = ""
    result_text = ""
    try:
        with redirect_stdout(output):
            value = _run_script(source)
        result_text = _print_string(value)
    except (SelfParsingError, SelfException) as problem:
        error = str(problem)
    except Exception as problem:
        error = type(problem).__name__ + ": " + str(problem)
        if os.environ.get("SELF_PLAYGROUND_TRACEBACK"):
            error += "\n" + traceback.format_exc()
    return json.dumps({
        "output": output.getvalue(),
        "error": error,
        "result": result_text,
    })
