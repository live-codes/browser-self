import type { Node } from "./ast";
import type { Interpreter } from "./interpreter";

type ParseFn = (source: string) => Node;
type InterpreterFactory = (lobby?: any) => Interpreter;

let parseSource: ParseFn | null = null;
let makeInterpreter: InterpreterFactory | null = null;

export function setRuntime(parser: ParseFn, interpreter: InterpreterFactory): void {
  parseSource = parser;
  makeInterpreter = interpreter;
}

export function parse(source: string): Node {
  if (!parseSource) throw new Error("Self parser is not initialized");
  return parseSource(source);
}

export function createInterpreter(lobby?: any): Interpreter {
  if (!makeInterpreter) throw new Error("Self interpreter is not initialized");
  return makeInterpreter(lobby);
}
