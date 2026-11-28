import { formatFloat } from "./self/ast";
import { Interpreter } from "./self/interpreter";
import { Parser } from "./self/parser";
import { SelfFalse, SelfFloat, SelfInteger, SelfString, SelfTrue } from "./self/core";
import { getOutput, resetOutput } from "./self/output";

export * from "./self";

export const SELF_VERSION = "0.1.0";

/** The trimmed core world has no process scheduler; String>>print consults it before printing. */
const SCHEDULER_SOURCE =
  "lobby _AddSlots: (| scheduler = (| parent* = lobby. isRunning = (| | false) |) |).";

export interface CreateInterpreterOptions {
  /**
   * Called with 0 then 1 while the core Self world is prepared. The world is shared by every
   * interpreter in this realm, so this runs once.
   */
  onProgress?: (value: number) => void;
}

export interface SelfRunResult {
  stdout: string;
  stderr: string;
  /** stdout and stderr in write order; Self currently writes only stdout. */
  output: string;
  /** Empty on success, so `errors.length` is a reliable failure test. */
  errors: string[];
  /** 0 on success, 1 on a parse or runtime error. */
  exitCode: 0 | 1;
  /** The printed value of the final expression, when it has a concise representation. */
  result: string | null;
  durationMs: number;
}

export interface SelfInterpreter {
  readonly ready: true;
  readonly version: string;
  /**
   * Evaluate Self source. Calls on one interpreter are serialized, and the Self world persists
   * between runs (as in a normal Self session). `input` is accepted for API symmetry with the other
   * LiveCodes interpreters but the core Self modules do not expose stdin.
   */
  run(code: string, input?: string): Promise<SelfRunResult>;
  /** Detach this handle. The shared warm world stays available to other handles. */
  dispose(): void;
}

interface World {
  interpreter: Interpreter;
  parser: Parser;
  queue: Promise<unknown>;
}

let worldPromise: Promise<World> | null = null;

function bootWorld(options: CreateInterpreterOptions): Promise<World> {
  if (!worldPromise) {
    worldPromise = (async () => {
      options.onProgress?.(0);
      const interpreter = new Interpreter();
      interpreter.initializeBootstrap();
      const parser = new Parser();
      interpreter.interpret(parser.parse(SCHEDULER_SOURCE));
      options.onProgress?.(1);
      return { interpreter, parser, queue: Promise.resolve() };
    })().catch((error) => {
      worldPromise = null;
      throw error;
    });
  }
  return worldPromise;
}

function printable(value: any): string | null {
  if (value instanceof SelfInteger) return String(value.getValue());
  if (value instanceof SelfFloat) return formatFloat(value.getValue());
  if (value instanceof SelfString) return `'${value.getValue()}'`;
  if (value instanceof SelfTrue) return "true";
  if (value instanceof SelfFalse) return "false";
  try {
    const printed = value.passUnaryMessage("printString");
    if (printed instanceof SelfString) {
      const text = printed.getValue();
      if (text.length <= 160) return text;
    }
  } catch {
    // Not every object has a concise printString.
  }
  return null;
}

function runOnce(world: World, code: string): SelfRunResult {
  resetOutput();
  const started = performance.now();
  let result: string | null = null;
  let errors: string[] = [];
  let exitCode: 0 | 1 = 0;

  try {
    const value = world.interpreter.interpret(world.parser.parse(code));
    result = printable(value);
  } catch (error) {
    errors = [error instanceof Error ? error.message : String(error)];
    exitCode = 1;
  }

  const output = getOutput();
  return {
    stdout: output,
    stderr: "",
    output,
    errors,
    exitCode,
    result,
    durationMs: Math.round(performance.now() - started),
  };
}

/**
 * Create a Self interpreter. The core world is bootstrapped once per realm and shared by subsequent
 * calls, so repeated calls are cheap; each handle has its own disposed flag.
 */
export async function createInterpreter(
  options: CreateInterpreterOptions = {},
): Promise<SelfInterpreter> {
  const world = await bootWorld(options);
  let disposed = false;

  return {
    ready: true,
    version: SELF_VERSION,

    run(code: string, _input?: string): Promise<SelfRunResult> {
      if (disposed) return Promise.reject(new Error("This Self interpreter has been disposed."));
      if (typeof code !== "string") {
        return Promise.reject(new Error("run() needs the Self source as its first argument."));
      }

      const task = world.queue.then(() => runOnce(world, code));
      world.queue = task.catch(() => undefined);
      return task;
    },

    dispose(): void {
      disposed = true;
    },
  };
}
