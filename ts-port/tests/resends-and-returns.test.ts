import { beforeAll, describe, expect, it } from "vite-plus/test";
import {
  BinaryMessageNode,
  BinarySlotNode,
  BlockNode,
  CodeNode,
  DataSlotNode,
  Interpreter,
  IntegerNode,
  KeywordMessageNode,
  KeywordSlotNode,
  Messages,
  Parser,
  ParentSlotNode,
  RegularObjectNode,
  ResendNode,
  SelfException,
  SelfInteger,
  SelfObject,
  SelfSlot,
  UnaryMessageNode,
  readSelfFile,
  writeSelfFile,
} from "../src/self";

function expectSelfError(fn: () => unknown, message: string): void {
  let error: unknown;
  try {
    fn();
  } catch (caught) {
    error = caught;
  }
  expect(error).toBeInstanceOf(SelfException);
  expect((error as Error).message).toBe(message);
}

describe("resend edge cases", () => {
  it("handles bad binary resends", () => {
    const interpreter = new Interpreter();
    const p = new Parser();
    expectSelfError(
      () => {
        const x = new DataSlotNode(
          "x",
          "=",
          new RegularObjectNode(
            null,
            new CodeNode([
              new BinaryMessageNode(new ResendNode("resend"), "+", new IntegerNode(5)),
            ]),
          ),
        );
        const parent = new ParentSlotNode(
          "p",
          "=",
          new RegularObjectNode([new DataSlotNode("bad", "=", new IntegerNode(1))]),
        );
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([parent, x]), "x")]),
        );
      },
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "+"),
    );

    expectSelfError(
      () => {
        const x = new DataSlotNode(
          "x",
          "=",
          new RegularObjectNode(
            null,
            new CodeNode([
              new BinaryMessageNode(new ResendNode("resend"), "+", new IntegerNode(5)),
            ]),
          ),
        );
        const p1 = new ParentSlotNode(
          "p1",
          "=",
          new RegularObjectNode([
            new BinarySlotNode(
              "+",
              new RegularObjectNode(null, new CodeNode([new IntegerNode(1)])),
              "arg",
            ),
          ]),
        );
        const p2 = new ParentSlotNode(
          "p2",
          "=",
          new RegularObjectNode([
            new BinarySlotNode(
              "+",
              new RegularObjectNode(null, new CodeNode([new IntegerNode(2)])),
              "arg",
            ),
          ]),
        );
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, p2, x]), "x")]),
        );
      },
      Messages.LOOKUP_ERROR_MULTIPLE_SLOTS.replace("{}", "+"),
    );
    void p;
  });

  it("handles bad keyword resends", () => {
    const interpreter = new Interpreter();
    expectSelfError(
      () => {
        const resend = new KeywordMessageNode(
          new ResendNode("resend"),
          ["bad:"],
          [new IntegerNode(1)],
        );
        const x = new DataSlotNode("x", "=", new RegularObjectNode(null, new CodeNode([resend])));
        const method = new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(null, "a")]));
        const slot = new KeywordSlotNode(["x:"], method, ["a"]);
        const p = new ParentSlotNode("p", "=", new RegularObjectNode([slot]));
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p, x]), "x")]),
        );
      },
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "bad:"),
    );

    expectSelfError(
      () => {
        const resend = new KeywordMessageNode(
          new ResendNode("resend"),
          ["x:"],
          [new IntegerNode(1)],
        );
        const x = new DataSlotNode("x", "=", new RegularObjectNode(null, new CodeNode([resend])));
        const method1 = new RegularObjectNode(null, new CodeNode([new IntegerNode(1)]));
        const method2 = new RegularObjectNode(null, new CodeNode([new IntegerNode(2)]));
        const p1 = new ParentSlotNode(
          "p1",
          "=",
          new RegularObjectNode([new KeywordSlotNode(["x:"], method1, ["a"])]),
        );
        const p2 = new ParentSlotNode(
          "p2",
          "=",
          new RegularObjectNode([new KeywordSlotNode(["x:"], method2, ["a"])]),
        );
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, p2, x]), "x")]),
        );
      },
      Messages.LOOKUP_ERROR_MULTIPLE_SLOTS.replace("{}", "x:"),
    );
  });

  it("supports bad directed binary/keyword resends", () => {
    const interpreter = new Interpreter();
    expectSelfError(
      () => {
        const resend = new BinaryMessageNode(new ResendNode("a"), "+", new IntegerNode(5));
        const x = new DataSlotNode("x", "=", new RegularObjectNode(null, new CodeNode([resend])));
        const method = new RegularObjectNode(
          null,
          new CodeNode([new UnaryMessageNode(null, "arg")]),
        );
        const a = new DataSlotNode(
          "a",
          "=",
          new RegularObjectNode([new BinarySlotNode("+", method, "arg")]),
        );
        const p = new ParentSlotNode("p", "=", new RegularObjectNode([a]));
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p, x]), "x")]),
        );
      },
      Messages.NO_DELEGATEE_SLOT.replace("{}", "a"),
    );
  });

  it("uses the correct resend receiver", () => {
    const interpreter = new Interpreter();
    const p = new Parser();
    expect(
      interpreter
        .interpret(p.parse("(| p* = (| m = (| | resend.m). p* = (| m = 1 |) |) |) m"))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          p.parse("(| p* = (| m1 = (| | resend.m2). p* = (| m2 = 1 |). m2 = 2 |). m2 = 3 |) m1"),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
  });
});

describe("non-local returns (full)", () => {
  const interpreter = new Interpreter();
  const p = new Parser();

  it("returns from nested return blocks in objects", () => {
    const inner = new CodeNode([new IntegerNode(2)]);
    inner.setHasCaret(true);
    const value = new UnaryMessageNode(new BlockNode(null, inner), "value");
    const outer = new UnaryMessageNode(
      new BlockNode(null, new CodeNode([value, new IntegerNode(9)])),
      "value",
    );
    const object = new RegularObjectNode([
      new DataSlotNode(
        "y",
        "=",
        new RegularObjectNode(null, new CodeNode([outer, new IntegerNode(10)])),
      ),
    ]);
    expect(
      interpreter.interpret(new CodeNode([new UnaryMessageNode(object, "y")])).toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(
      interpreter
        .interpret(new CodeNode([new UnaryMessageNode(object, "y"), new IntegerNode(11)]))
        .toString(),
    ).toBe(new SelfInteger(11).toString());
  });

  it("returns through blocks passed to methods", () => {
    expect(
      interpreter
        .interpret(
          p.parse("(| doIt: b = (| | (b value: 1) + (b value: 2) ) |) doIt: [|:arg| ^arg]"),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b. 1). s: b = (| | t: b. 2). t: b = (| | b value. 3) |) f: [^4]. 5",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(4).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: [^100]. 1). s: b = (| | t: b. 2). t: b = (| | b value. 3) |) f: [^4]. 5",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(5).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: [^100]. 1). s: b = (| | t: b. 2). t: b = (| | b value. 3) |) f: [^4]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(100).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b. 1). s: b = (| | t: [^100]. 2). t: b = (| | b value. 3) |) f: [^4]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b. 1). s: b = (| | t: [^100]. 2). t: b = (| | b value. 3) |) f: [^4]. 5",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(5).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b. 1). s: b = (| | t: b. 2). t: b = (| | [^100] value. 3) |) f: [^4]. 5",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(5).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b. 1). s: b = (| | t: b. 2). t: b = (| | [^100] value. 3) |) f: [^4]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b). s: b = (| | t: b. 2). t: b = (| | [^100] value. 3) |) f: [^4]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "(| f: b = (| | s: b). s: b = (| | t: b). t: b = (| | [^100] value. 3) |) f: [^4]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(100).toString());
    expect(
      interpreter
        .interpret(
          p.parse("(| f: b = (| | s: b). s: b = (| | t: b). t: b = (| | 100. 3) |) f: [^4]"),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
  });

  it("returns in keyword and binary argument positions", () => {
    const makeReturn = () => {
      const code = new CodeNode([new IntegerNode(2)]);
      code.setHasCaret(true);
      return new UnaryMessageNode(new BlockNode(null, code), "value");
    };
    const one = () => {
      const code = new CodeNode([new IntegerNode(1)]);
      code.setHasCaret(true);
      return new UnaryMessageNode(new BlockNode(null, code), "value");
    };
    expect(
      interpreter
        .interpret(new CodeNode([new BinaryMessageNode(one(), "+", makeReturn())]))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(new CodeNode([new KeywordMessageNode(one(), ["test:"], [makeReturn()])]))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
  });

  it("treats method returns as local", () => {
    expect(interpreter.interpret(p.parse("[^2] value. 3")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(p.parse("(| value = (| | ^2) |) value. 3")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
  });
});

describe("extra primitive cases", () => {
  let interpreter: Interpreter;
  beforeAll(() => {
    interpreter = new Interpreter();
    interpreter.initializeBootstrap();
  }, 60000);

  it("defines argument and parent slots", () => {
    const p = new Parser();
    const node = new CodeNode([
      new KeywordMessageNode(
        new RegularObjectNode([
          new BinarySlotNode(
            "+",
            new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(null, "arg")])),
            "arg",
          ),
        ]),
        ["_Define:"],
        [new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(1))])],
      ),
    ]);
    expect(interpreter.interpret(node).toString()).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(1), true)]]),
      }).toString(),
    );
    const parentNode = new CodeNode([
      new KeywordMessageNode(
        new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(1))]),
        ["_Define:"],
        [new RegularObjectNode([new ParentSlotNode("p", "=", new RegularObjectNode())])],
      ),
    ]);
    expect(interpreter.interpret(parentNode).toString()).toBe(
      new SelfObject({
        parentSlots: new Map([["p", new SelfSlot("p", new SelfObject(), true)]]),
      }).toString(),
    );
    void p;
  });

  it("runs nested scripts and restarts sum loop", () => {
    const p = new Parser();
    const original = readSelfFile("test.self");
    try {
      writeSelfFile("test.self", "x: 3. x");
      expect(
        interpreter
          .interpret(
            p.parse(
              "_AddSlots: (|x <- 1|). (| sc = (| x = 2 | 'self_files/test.self' _RunScript) |) sc",
            ),
          )
          .toString(),
      ).toBe(new SelfInteger(3).toString());
    } finally {
      writeSelfFile("test.self", original);
    }
    expect(
      interpreter
        .interpret(
          p.parse(
            "lobby _AddSlots: (| i <- 0. sum <-0 |). [sum: sum + i. (i _IntEQ: 10) ifTrue: [^ sum] False: ['no']. i: i + 1. _Restart] value",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(55).toString());
    expect(interpreter.interpret(p.parse("lobby i")).toString()).toBe(
      new SelfInteger(10).toString(),
    );
  });
});
