import { describe, expect, it } from "vite-plus/test";
import { Interpreter } from "../src/self/interpreter";
import { Parser } from "../src/self/parser";
import { SelfInteger, SelfString } from "../src/self/core";

describe("interpreter smoke", () => {
  it("runs primitive arithmetic", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("1 _IntAdd: 2")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
    expect(interpreter.interpret(parser.parse("'Hello' _StringCanonicalize")).toString()).toBe(
      new SelfString("Hello").toString(),
    );
  });

  it("invokes blocks with arguments", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(
      interpreter.interpret(parser.parse("[|:v. :i| v _IntAdd: i] value: 1 With: 2")).toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(interpreter.interpret(parser.parse("[|:v| v _IntAdd: 1] value: 2")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
  });
});
