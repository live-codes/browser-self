import { describe, expect, it } from "vite-plus/test";
import {
  ArgumentSlotNode,
  BinaryMessageNode,
  BinarySlotNode,
  BlockNode,
  CodeNode,
  DataSlotNode,
  Interpreter,
  IntegerNode,
  KeywordMessageNode,
  Messages,
  Parser,
  ParentSlotNode,
  RegularObjectNode,
  SelfBoolean,
  SelfException,
  SelfInteger,
  SelfLobby,
  SelfObject,
  SelfSlot,
  SelfString,
  StringNode,
  UnaryMessageNode,
} from "../src/self";

const addPlusString = "traits _AddSlots: (| smallInt = (| + x = (| | _IntAdd: x ) |) |)";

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

describe("object annotations", () => {
  it("interprets nested annotations", () => {
    const interpreter = new Interpreter();
    const node = new CodeNode([
      new RegularObjectNode(
        [
          new DataSlotNode("x", "=", new IntegerNode(1), ["s1"]),
          new DataSlotNode("y", "=", new IntegerNode(2), ["s1", "s2"]),
          new DataSlotNode("z", "=", new IntegerNode(3)),
        ],
        null,
        new StringNode("obj1"),
      ),
    ]);
    expect(interpreter.interpret(node).toString()).toBe(
      new SelfObject({
        annotation: "obj1",
        slots: new Map([
          ["x", new SelfSlot("x", new SelfInteger(1), true, undefined, ["s1"])],
          ["y", new SelfSlot("y", new SelfInteger(2), true, undefined, ["s1", "s2"])],
          ["z", new SelfSlot("z", new SelfInteger(3), true)],
        ]),
      }).toString(),
    );
  });

  it("interprets parallel annotations", () => {
    const interpreter = new Interpreter();
    const node = new CodeNode([
      new RegularObjectNode(
        [
          new DataSlotNode("x", "=", new IntegerNode(1), ["s1"]),
          new DataSlotNode("y", "=", new IntegerNode(2), ["s1", "s2"]),
          new DataSlotNode("d", "=", new IntegerNode(4), ["s1", "s3"]),
          new DataSlotNode("z", "=", new IntegerNode(3)),
        ],
        null,
        new StringNode("obj1"),
      ),
    ]);
    expect(interpreter.interpret(node).toString()).toBe(
      new SelfObject({
        annotation: "obj1",
        slots: new Map([
          ["x", new SelfSlot("x", new SelfInteger(1), true, undefined, ["s1"])],
          ["y", new SelfSlot("y", new SelfInteger(2), true, undefined, ["s1", "s2"])],
          ["d", new SelfSlot("d", new SelfInteger(4), true, undefined, ["s1", "s3"])],
          ["z", new SelfSlot("z", new SelfInteger(3), true)],
        ]),
      }).toString(),
    );
  });
});

describe("blocks", () => {
  it("interprets an empty block", () => {
    const interpreter = new Interpreter();
    const expected = new SelfObject({
      slots: new Map([
        ["l ", new SelfSlot("l ", SelfLobby.getLobby(), true)],
        [
          "value",
          new SelfSlot(
            "value",
            new SelfObject({
              parentSlots: new Map([
                [
                  "",
                  new SelfSlot(
                    "",
                    new SelfObject({
                      parentSlots: new Map([
                        ["self", new SelfSlot("self", SelfLobby.getLobby(), true)],
                      ]),
                    }),
                    true,
                  ),
                ],
              ]),
              code: new CodeNode([new RegularObjectNode()]),
            }),
            true,
          ),
        ],
      ]),
    });
    expect(interpreter.interpret(new CodeNode([new BlockNode()])).toString()).toBe(
      expected.toString(),
    );
  });

  it("interprets a code block", () => {
    const interpreter = new Interpreter();
    const expected = new SelfObject({
      slots: new Map([
        ["l ", new SelfSlot("l ", SelfLobby.getLobby(), true)],
        [
          "value",
          new SelfSlot(
            "value",
            new SelfObject({
              parentSlots: new Map([
                [
                  "",
                  new SelfSlot(
                    "",
                    new SelfObject({
                      parentSlots: new Map([
                        ["self", new SelfSlot("self", SelfLobby.getLobby(), true)],
                      ]),
                    }),
                    true,
                  ),
                ],
              ]),
              code: new CodeNode([new IntegerNode(1), new IntegerNode(2)]),
            }),
            true,
          ),
        ],
      ]),
    });
    expect(
      interpreter
        .interpret(
          new CodeNode([
            new BlockNode(null, new CodeNode([new IntegerNode(1), new IntegerNode(2)])),
          ]),
        )
        .toString(),
    ).toBe(expected.toString());
  });

  it("interprets argument blocks", () => {
    const interpreter = new Interpreter();
    const slots = [
      new ArgumentSlotNode("arg"),
      new DataSlotNode("a", "=", new IntegerNode(2)),
      new ParentSlotNode("b", "=", new IntegerNode(1)),
    ];
    const expected = new SelfObject({
      slots: new Map([
        ["l ", new SelfSlot("l ", SelfLobby.getLobby(), true)],
        [
          "value:",
          new SelfSlot(
            "value:",
            new SelfObject({
              slots: new Map([["a", new SelfSlot("a", new SelfInteger(2), true)]]),
              argSlots: new Map([["arg", new SelfSlot("arg")]]),
              parentSlots: new Map([
                ["b", new SelfSlot("b", new SelfInteger(1), true)],
                [
                  "",
                  new SelfSlot(
                    "",
                    new SelfObject({
                      parentSlots: new Map([
                        ["self", new SelfSlot("self", SelfLobby.getLobby(), true)],
                      ]),
                    }),
                    true,
                  ),
                ],
              ]),
              code: new CodeNode([new IntegerNode(1), new IntegerNode(2)]),
            }),
            true,
            ["value:"],
          ),
        ],
      ]),
    });
    expect(
      interpreter
        .interpret(
          new CodeNode([
            new BlockNode(slots, new CodeNode([new IntegerNode(1), new IntegerNode(2)])),
          ]),
        )
        .toString(),
    ).toBe(expected.toString());
  });

  it("interprets multi-argument blocks and calls", () => {
    const interpreter = new Interpreter();
    interpreter.interpret(new Parser().parse(addPlusString));
    const slots = [new ArgumentSlotNode("a"), new ArgumentSlotNode("b"), new ArgumentSlotNode("c")];
    const innerCode = new CodeNode([
      new BinaryMessageNode(
        new BinaryMessageNode(
          new UnaryMessageNode(null, "a"),
          "+",
          new UnaryMessageNode(null, "b"),
        ),
        "+",
        new UnaryMessageNode(null, "c"),
      ),
    ]);
    const block = new BlockNode(slots, innerCode);
    const expected = new SelfObject({
      slots: new Map([
        ["l ", new SelfSlot("l ", SelfLobby.getLobby(), true)],
        [
          "value:With:With:",
          new SelfSlot(
            "value:With:With:",
            new SelfObject({
              argSlots: new Map([
                ["a", new SelfSlot("a")],
                ["b", new SelfSlot("b")],
                ["c", new SelfSlot("c")],
              ]),
              parentSlots: new Map([
                [
                  "",
                  new SelfSlot(
                    "",
                    new SelfObject({
                      parentSlots: new Map([
                        ["self", new SelfSlot("self", SelfLobby.getLobby(), true)],
                      ]),
                    }),
                    true,
                  ),
                ],
              ]),
              code: innerCode,
            }),
            true,
            ["value:", "With:", "With:"],
          ),
        ],
      ]),
    });
    expect(interpreter.interpret(new CodeNode([block])).toString()).toBe(expected.toString());
    expect(
      interpreter
        .interpret(
          new CodeNode([
            new KeywordMessageNode(
              block,
              ["value:", "With:", "With:"],
              [new IntegerNode(1), new IntegerNode(2), new IntegerNode(3)],
            ),
          ]),
        )
        .toString(),
    ).toBe(new SelfInteger(6).toString());
  });

  it("captures block context", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    interpreter.interpret(parser.parse(addPlusString));
    expect(
      interpreter.interpret(parser.parse("(|a = 1. x = (|b=2| [a + b] value) |) x")).toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(
      interpreter
        .interpret(parser.parse("(| x = (| a = 1| y: [a]). y: block = (|a = 2| block value) |) x"))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          parser.parse(
            "(| doIt: block = (| | (block value: 1) + (block value: 2)) |) doIt: [|:arg| arg + arg]",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(6).toString());
    expect(interpreter.interpret(parser.parse("[| a. | a: 1. a] value")).toString()).toBe(
      new SelfInteger(1).toString(),
    );
  });
});

describe("method objects", () => {
  it("calls unary methods and parent lookups", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("(|x = (| | 1)|) x")).toString()).toBe(
      new SelfInteger(1).toString(),
    );
    expect(interpreter.interpret(parser.parse("(|y = 5. x = (| | y)|) x")).toString()).toBe(
      new SelfInteger(5).toString(),
    );
    expect(interpreter.interpret(parser.parse("(|y = 5. x = (| | self y)|) x")).toString()).toBe(
      new SelfInteger(5).toString(),
    );
  });

  it("defers method code until called", () => {
    const interpreter = new Interpreter();
    const inner = new RegularObjectNode([], new UnaryMessageNode(new RegularObjectNode(), "bogus"));
    const objectNode = new RegularObjectNode([new DataSlotNode("x", "=", inner)]);
    const expected = new SelfObject({
      slots: new Map([
        [
          "x",
          new SelfSlot(
            "x",
            new SelfObject({
              code: new UnaryMessageNode(new RegularObjectNode(), "bogus"),
            }),
            true,
          ),
        ],
      ]),
    });
    expect(interpreter.interpret(new CodeNode([objectNode])).toString()).toBe(expected.toString());
    expectSelfError(
      () => interpreter.interpret(new CodeNode([new UnaryMessageNode(objectNode, "x")])),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "bogus"),
    );
  });

  it("runs methods multiple times and manages self", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    interpreter.interpret(parser.parse(addPlusString));
    expect(
      interpreter.interpret(parser.parse("_AddSlots: (|y = (| | 1 + 2 ) |). y. y")).toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(
      interpreter
        .interpret(parser.parse("_AddSlots: (|y = (| x <- 1| x: (x + 1). x) |). y. y"))
        .toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(
      interpreter
        .interpret(parser.parse("(| p: a = (| | self _Eq: a). x = (| | p: self)|) x"))
        .toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter
        .interpret(parser.parse("(| x* = (|y = (| | self)|). z = (| | x.y _Eq: self)|) z"))
        .toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter
        .interpret(parser.parse("(| x* = (|y = (| | self)|). z = (| | x y _Eq: x)|) z"))
        .toString(),
    ).toBe(SelfBoolean(true).toString());
  });
});

describe("primitive object interpretation", () => {
  it("interprets random integers", () => {
    const interpreter = new Interpreter();
    for (let i = 0; i < 10; i++) {
      const number = Math.floor(Math.random() * 19999999) - 9999999;
      expect(interpreter.interpret(new CodeNode([new IntegerNode(number)])).toString()).toBe(
        new SelfInteger(number).toString(),
      );
    }
  });

  it("interprets strings and escapes", () => {
    const interpreter = new Interpreter();
    expect(interpreter.interpret(new CodeNode([new StringNode("test")])).toString()).toBe(
      new SelfString("test").toString(),
    );
    expect(
      interpreter
        .interpret(new CodeNode([new StringNode('\t\b\n\f\r\v\x07\0\\\'""?\xff')]))
        .toString(),
    ).toBe(new SelfString('\t\b\n\f\r\v\x07\0\\\'""?\xff').toString());
  });
});

describe("regular objects", () => {
  it("interprets empty and simple objects", () => {
    const interpreter = new Interpreter();
    expect(interpreter.interpret(new CodeNode([new RegularObjectNode()])).toString()).toBe(
      new SelfObject().toString(),
    );
    expect(
      interpreter
        .interpret(
          new CodeNode([new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(4))])]),
        )
        .toString(),
    ).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(4), true)]]),
      }).toString(),
    );
  });

  it("interprets complicated objects with writer slots", () => {
    const interpreter = new Interpreter();
    const node = new CodeNode([
      new RegularObjectNode([
        new DataSlotNode("x", "=", new IntegerNode(4)),
        new DataSlotNode(
          "y",
          "<-",
          new RegularObjectNode([new DataSlotNode("z", "=", new IntegerNode(4))]),
        ),
      ]),
    ]);
    const argSlots = new Map([["arg", new SelfSlot("arg")]]);
    const code = new KeywordMessageNode(
      null,
      ["_Assignment:", "Value:"],
      [new StringNode("y"), new UnaryMessageNode(null, "arg")],
    );
    const expected = new SelfObject({
      slots: new Map([
        ["x", new SelfSlot("x", new SelfInteger(4), true)],
        [
          "y",
          new SelfSlot(
            "y",
            new SelfObject({
              slots: new Map([["z", new SelfSlot("z", new SelfInteger(4), true)]]),
            }),
            false,
          ),
        ],
        ["y:", new SelfSlot("y:", new SelfObject({ argSlots, code }), false, ["y:"])],
      ]),
    });
    expect(interpreter.interpret(node).toString()).toBe(expected.toString());
  });
});

describe("slots", () => {
  it("interprets argument slots", () => {
    const interpreter = new Interpreter();
    const inner = new RegularObjectNode(
      [new ArgumentSlotNode("arg")],
      new UnaryMessageNode(null, "arg"),
    );
    const parsed = new CodeNode([new RegularObjectNode([new BinarySlotNode("+", inner)])]);
    const expected = new SelfObject({
      slots: new Map([
        [
          "+",
          new SelfSlot(
            "+",
            new SelfObject({
              argSlots: new Map([["arg", new SelfSlot("arg")]]),
              code: new UnaryMessageNode(null, "arg"),
            }),
            true,
          ),
        ],
      ]),
    });
    expect(interpreter.interpret(parsed).toString()).toBe(expected.toString());
    expect(
      interpreter
        .interpret(
          new CodeNode([
            new BinaryMessageNode(
              new RegularObjectNode([
                new BinarySlotNode(
                  "+",
                  new RegularObjectNode(
                    [new ArgumentSlotNode("arg")],
                    new UnaryMessageNode(null, "arg"),
                  ),
                ),
              ]),
              "+",
              new IntegerNode(5),
            ),
          ]),
        )
        .toString(),
    ).toBe(new SelfInteger(5).toString());
  });

  it("interprets parent slots and detects ambiguity", () => {
    const interpreter = new Interpreter();
    const p = new Parser();
    expect(interpreter.interpret(p.parse("(| parent* = (|x=5|) |) x")).toString()).toBe(
      new SelfInteger(5).toString(),
    );
    expect(
      interpreter.interpret(p.parse("(| parent* = (| parent2* = (|x=5|) |) |) x")).toString(),
    ).toBe(new SelfInteger(5).toString());
    expect(
      interpreter
        .interpret(p.parse("(| parent* = (| x = 4. parent2* = (|x=5|) |) |) x"))
        .toString(),
    ).toBe(new SelfInteger(4).toString());
    expectSelfError(
      () => interpreter.interpret(p.parse("(| parent* = (|x = 5|). parent2* = (|x = 4|) |) x")),
      Messages.LOOKUP_ERROR_MULTIPLE_SLOTS.replace("{}", "x"),
    );
    expectSelfError(
      () => interpreter.interpret(p.parse("(lobby _AddSlots: (|x* = (| y* = lobby |) |)) z")),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "z"),
    );
  });
});
