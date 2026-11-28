import { describe, expect, it } from "vite-plus/test";
import { Interpreter } from "../src/self/interpreter";
import { Parser } from "../src/self/parser";
import { SelfBoolean, SelfInteger } from "../src/self/core";

describe("bootstrap smoke", () => {
  it("loads the core world", () => {
    const interpreter = new Interpreter();
    interpreter.initializeBootstrap();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("1 + 2")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
    expect(interpreter.interpret(parser.parse("true && false")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
  }, 60000);
});
