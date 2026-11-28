import type { Node } from "./ast";
import type { Interpreter } from "./interpreter";
type ParseFn = (source: string) => Node;
type InterpreterFactory = (lobby?: any) => Interpreter;
export declare function setRuntime(parser: ParseFn, interpreter: InterpreterFactory): void;
export declare function parse(source: string): Node;
export declare function createInterpreter(lobby?: any): Interpreter;
export {};
