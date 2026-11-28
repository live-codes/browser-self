import { createInterpreter, type SelfInterpreter } from "./index";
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
let runtime: SelfInterpreter | null = null;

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

async function run(): Promise<void> {
  if (!ready || busy || !runtime) return;
  const source = codeEl.value;
  if (source.trim() === "") return;

  setBusy(true);
  setStatus("running…");
  try {
    const result = await runtime.run(source);
    clearOutput();
    let wrote = false;
    if (result.output) {
      appendLine(result.output);
      wrote = true;
    }
    if (result.errors.length > 0) {
      appendLine(result.errors[0], "err");
      wrote = true;
    }
    if (result.result) {
      appendLine(`=> ${result.result}\n`, "result");
      wrote = true;
    }
    if (!wrote) showPlaceholder("the program printed nothing and returned no value");
    setStatus(
      result.exitCode === 0 ? `ok · ${result.durationMs} ms` : `error · ${result.durationMs} ms`,
      result.exitCode === 0 ? "ok" : "err",
    );
  } catch (error) {
    clearOutput();
    appendLine((error as Error).message, "err");
    setStatus("error", "err");
  } finally {
    setBusy(false);
  }
}

function boot(): void {
  setBusy(true);
  setStatus("booting Self world…");
  setTimeout(async () => {
    try {
      runtime = await createInterpreter({
        onProgress: (value) => {
          if (value === 0) setStatus("booting Self world…");
        },
      });
      ready = true;
      setBusy(false);
      setStatus("ready");
      showPlaceholder("Press Run (or Ctrl/Cmd + Enter).");
    } catch (error) {
      ready = false;
      setBusy(false);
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
  if (ready) void run();
});
codeEl.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    void run();
  }
});

boot();
