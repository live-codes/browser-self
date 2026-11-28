import {
  formatFloat,
  Interpreter,
  Parser,
  SelfFloat,
  SelfInteger,
  SelfString,
  SelfTrue,
  SelfFalse,
} from "./self";
import { getOutput, resetOutput } from "./self/output";
import "./style.css";

const EXAMPLES = [
  { name: "Hello, Self", code: "'Hello from TypeScript!' printLine." },
  { name: "Arithmetic (left to right)", code: "1 + 2 * 3.\n(2 + 3) * 4." },
  { name: "Objects and methods", code: "(| x <- 2. y <- 3. sum = (| | x + y) |) sum." },
  { name: "Blocks and iteration", code: "1 to: 5 Do: [|:i| i printLine]." },
  {
    name: "FizzBuzz",
    code: [
      "1 to: 15 Do: [|:n|",
      "  (n % 15 = 0) ifTrue: ['FizzBuzz' printLine] False: [",
      "    (n % 3 = 0) ifTrue: ['Fizz' printLine] False: [",
      "      (n % 5 = 0) ifTrue: ['Buzz' printLine] False: [n printLine]]].",
      "].",
    ].join("\n"),
  },
  {
    name: "Recursion",
    code: "(| factorial: n = (| | n <= 1 ifTrue: [1] False: [n * (factorial: n - 1)]) |) factorial: 10.",
  },
];

const codeEl = document.getElementById("code") as HTMLTextAreaElement;
const outEl = document.getElementById("out") as HTMLPreElement;
const runEl = document.getElementById("run") as HTMLButtonElement;
const examplesEl = document.getElementById("examples") as HTMLSelectElement;
const statusEl = document.getElementById("status") as HTMLSpanElement;

let ready = false;
let busy = false;
let interpreter: Interpreter | null = null;
let parser: Parser | null = null;

function setStatus(text: string, kind = ""): void {
  statusEl.textContent = text;
  statusEl.className = kind;
}

function setBusy(value: boolean): void {
  busy = value;
  runEl.disabled = value || !ready;
  examplesEl.disabled = value || !ready;
}

function appendLine(text: string, className = ""): void {
  if (!text) return;
  if (outEl.textContent && !outEl.textContent.endsWith("\n"))
    outEl.appendChild(document.createTextNode("\n"));
  const node = document.createElement("span");
  if (className) node.className = className;
  node.textContent = text;
  outEl.appendChild(node);
}

function clearOutput(): void {
  outEl.textContent = "";
  outEl.classList.remove("placeholder");
}

function showPlaceholder(text: string): void {
  clearOutput();
  outEl.classList.add("placeholder");
  outEl.textContent = text;
}

function printable(value: any): string {
  if (value instanceof SelfInteger) return String(value.getValue());
  if (value instanceof SelfFloat) return formatFloat(value.getValue());
  if (value instanceof SelfString) return `'${value.getValue()}'`;
  if (value instanceof SelfTrue) return "true";
  if (value instanceof SelfFalse) return "false";
  try {
    const printed = value.passUnaryMessage("printString");
    if (printed instanceof SelfString) {
      const text = printed.getValue();
      if (text.length <= 140) return text;
    }
  } catch {
    // objects do not always have a concise printString
  }
  return "";
}

function run(): void {
  if (!ready || busy || !interpreter || !parser) return;
  const source = codeEl.value;
  if (source.trim() === "") return;

  setBusy(true);
  setStatus("running…");
  setTimeout(() => {
    const started = performance.now();
    resetOutput();
    let value: any;
    let error = "";
    try {
      value = interpreter!.interpret(parser!.parse(source));
    } catch (caught) {
      error = (caught as Error).message;
    }
    const elapsed = performance.now() - started;
    const output = getOutput();
    const result = error ? "" : printable(value);

    clearOutput();
    let wrote = false;
    if (output) {
      appendLine(output);
      wrote = true;
    }
    if (error) {
      appendLine(error, "err");
      wrote = true;
    }
    if (result) {
      appendLine(`=> ${result}\n`, "result");
      wrote = true;
    }
    if (!wrote) showPlaceholder("the program printed nothing and returned no value");
    setStatus(
      error ? `error · ${elapsed.toFixed(0)} ms` : `ok · ${elapsed.toFixed(0)} ms`,
      error ? "err" : "ok",
    );
    setBusy(false);
  }, 20);
}

function boot(): void {
  setBusy(true);
  setStatus("booting Self world…");
  setTimeout(() => {
    try {
      interpreter = new Interpreter();
      interpreter.initializeBootstrap();
      parser = new Parser();
      // The trimmed core world has no scheduler; String>>print checks it before
      // falling back to the _StringPrint primitive.
      interpreter.interpret(
        parser.parse(
          "lobby _AddSlots: (| scheduler = (| parent* = lobby. isRunning = (| | false) |) |).",
        ),
      );
      ready = true;
      setBusy(false);
      setStatus("ready");
      showPlaceholder("Press Run (or Ctrl/Cmd + Enter).");
    } catch (error) {
      setStatus("startup failed", "err");
      clearOutput();
      appendLine((error as Error).message, "err");
    }
  }, 30);
}

EXAMPLES.forEach((example, index) => {
  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = example.name;
  examplesEl.appendChild(option);
});

runEl.addEventListener("click", run);
examplesEl.addEventListener("change", () => {
  const example = EXAMPLES[Number(examplesEl.value)];
  if (!example) return;
  codeEl.value = example.code;
  if (ready) run();
});
codeEl.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    run();
  }
});

boot();
