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
  KeywordSlotNode,
  Messages,
  ParentSlotNode,
  Parser,
  RegularObjectNode,
  ResendNode,
  SelfBoolean,
  SelfException,
  SelfInteger,
  SelfObject,
  SelfSlot,
  SelfString,
  StringNode,
  UnaryMessageNode,
} from "../src/self";

const parser = () => new Parser();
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

describe("code expressions", () => {
  it("returns the last expression", () => {
    const interpreter = new Interpreter();
    const code = new CodeNode([new IntegerNode(1), new IntegerNode(2), new IntegerNode(3)]);
    expect(interpreter.interpret(code).toString()).toBe(new SelfInteger(3).toString());
  });

  it("reports the first failing message", () => {
    const interpreter = new Interpreter();
    const code = new CodeNode([
      new IntegerNode(1),
      new UnaryMessageNode(new IntegerNode(1), "x"),
      new KeywordMessageNode(new IntegerNode(1), ["_Nonexistant:"], [new IntegerNode(3)]),
    ]);
    expectSelfError(
      () => interpreter.interpret(code),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "x"),
    );
  });
});

describe("message passing", () => {
  it("passes unary messages", () => {
    const interpreter = new Interpreter();
    const object = new RegularObjectNode([
      new DataSlotNode("slot1", "=", new IntegerNode(1)),
      new DataSlotNode("slot2", "=", new IntegerNode(2)),
    ]);
    expect(
      interpreter.interpret(new CodeNode([new UnaryMessageNode(object, "slot1")])).toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter.interpret(new CodeNode([new UnaryMessageNode(object, "slot2")])).toString(),
    ).toBe(new SelfInteger(2).toString());
    expectSelfError(
      () => interpreter.interpret(new CodeNode([new UnaryMessageNode(object, "slot3")])),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "slot3"),
    );
  });

  it("passes nested unary messages", () => {
    const interpreter = new Interpreter();
    const inner = new RegularObjectNode([new DataSlotNode("int1", "=", new IntegerNode(1))]);
    const outer = new RegularObjectNode([new DataSlotNode("object1", "=", inner)]);
    const message = new CodeNode([
      new UnaryMessageNode(new UnaryMessageNode(outer, "object1"), "int1"),
    ]);
    expect(interpreter.interpret(message).toString()).toBe(new SelfInteger(1).toString());
  });

  it("passes binary messages", () => {
    const interpreter = new Interpreter();
    const object = new RegularObjectNode([
      new BinarySlotNode(
        "+",
        new RegularObjectNode(
          [new ArgumentSlotNode("arg")],
          new CodeNode([new UnaryMessageNode(null, "arg")]),
        ),
      ),
    ]);
    expect(
      interpreter
        .interpret(new CodeNode([new BinaryMessageNode(object, "+", new IntegerNode(5))]))
        .toString(),
    ).toBe(new SelfInteger(5).toString());
  });

  it("passes keyword messages", () => {
    const interpreter = new Interpreter();
    interpreter.interpret(parser().parse(addPlusString));
    const method = new RegularObjectNode(
      null,
      new CodeNode([
        new BinaryMessageNode(
          new UnaryMessageNode(null, "a"),
          "+",
          new UnaryMessageNode(null, "b"),
        ),
      ]),
    );
    const container = new RegularObjectNode([
      new KeywordSlotNode(["x:", "Y:"], method, ["a", "b"]),
    ]);
    const message = new CodeNode([
      new KeywordMessageNode(container, ["x:", "Y:"], [new IntegerNode(1), new IntegerNode(2)]),
    ]);
    expect(interpreter.interpret(message).toString()).toBe(new SelfInteger(3).toString());
  });

  it("sets self correctly and adds slots in methods", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(
      interpreter.interpret(p.parse("(| p: a = (| | _Eq: a). x = (| | p: self)|) x")).toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter
        .interpret(p.parse("_AddSlots: (| m = (| | _AddSlots: (| x <- 1 |) ) |). m. x"))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(interpreter.interpret(p.parse("self _Eq: lobby")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
  });

  it("resolves implicit receivers in blocks and methods", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(interpreter.interpret(p.parse("[|:x| [[x] value] value] value: 1")).toString()).toBe(
      new SelfInteger(1).toString(),
    );
    expect(
      interpreter.interpret(p.parse("[|:x| [|:x| [x] value] value: 2] value: 1")).toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(
      interpreter
        .interpret(p.parse("(|x=1. m = (| | [|:x| [|:x| x] value: 2] value: 3)|) m"))
        .toString(),
    ).toBe(new SelfInteger(2).toString());
  });
});

describe("resends", () => {
  it("supports undirected unary resends", () => {
    const interpreter = new Interpreter();
    const xSlot = new DataSlotNode(
      "x",
      "=",
      new RegularObjectNode(
        null,
        new CodeNode([new UnaryMessageNode(new ResendNode("resend"), "a")]),
      ),
    );
    const pSlot = new ParentSlotNode(
      "p",
      "=",
      new RegularObjectNode([new DataSlotNode("a", "=", new IntegerNode(1))]),
    );
    const node = new CodeNode([new UnaryMessageNode(new RegularObjectNode([pSlot, xSlot]), "x")]);
    expect(interpreter.interpret(node).toString()).toBe(new SelfInteger(1).toString());
  });

  it("reports missing and ambiguous resends", () => {
    const interpreter = new Interpreter();
    const xSlot = new DataSlotNode(
      "x",
      "=",
      new RegularObjectNode(
        null,
        new CodeNode([new UnaryMessageNode(new ResendNode("resend"), "bad")]),
      ),
    );
    const pSlot = new ParentSlotNode(
      "p",
      "=",
      new RegularObjectNode([new DataSlotNode("a", "=", new IntegerNode(1))]),
    );
    expectSelfError(
      () =>
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([pSlot, xSlot]), "x")]),
        ),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "bad"),
    );

    const p1 = new ParentSlotNode(
      "p1",
      "=",
      new RegularObjectNode([new DataSlotNode("a", "=", new IntegerNode(1))]),
    );
    const p2 = new ParentSlotNode(
      "p2",
      "=",
      new RegularObjectNode([new DataSlotNode("a", "=", new IntegerNode(2))]),
    );
    const ambiguousX = new DataSlotNode(
      "x",
      "=",
      new RegularObjectNode(
        null,
        new CodeNode([new UnaryMessageNode(new ResendNode("resend"), "a")]),
      ),
    );
    expectSelfError(
      () =>
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, p2, ambiguousX]), "x")]),
        ),
      Messages.LOOKUP_ERROR_MULTIPLE_SLOTS.replace("{}", "a"),
    );
  });

  it("supports directed resends", () => {
    const interpreter = new Interpreter();
    const mSlot = new DataSlotNode(
      "m",
      "=",
      new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(new ResendNode("p1"), "x")])),
    );
    const p1 = new ParentSlotNode(
      "p1",
      "=",
      new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(1))]),
    );
    const p2 = new ParentSlotNode(
      "p2",
      "=",
      new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(2))]),
    );
    expect(
      interpreter
        .interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, p2, mSlot]), "m")]),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    const m2 = new DataSlotNode(
      "m",
      "=",
      new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(new ResendNode("p2"), "x")])),
    );
    expect(
      interpreter
        .interpret(new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, p2, m2]), "m")]))
        .toString(),
    ).toBe(new SelfInteger(2).toString());
    const bad = new DataSlotNode(
      "m",
      "=",
      new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(new ResendNode("bad"), "x")])),
    );
    expectSelfError(
      () =>
        interpreter.interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, bad]), "m")]),
        ),
      Messages.NO_DELEGATEE_SLOT.replace("{}", "bad"),
    );
  });

  it("supports binary and keyword resends", () => {
    const interpreter = new Interpreter();
    const p = parser();
    interpreter.interpret(p.parse(addPlusString));
    const x = new DataSlotNode(
      "x",
      "=",
      new RegularObjectNode(
        null,
        new CodeNode([new BinaryMessageNode(new ResendNode("resend"), "+", new IntegerNode(5))]),
      ),
    );
    const plus = new BinarySlotNode(
      "+",
      new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(null, "arg")])),
      "arg",
    );
    const p1 = new ParentSlotNode("p", "=", new RegularObjectNode([plus]));
    expect(
      interpreter
        .interpret(new CodeNode([new UnaryMessageNode(new RegularObjectNode([p1, x]), "x")]))
        .toString(),
    ).toBe(new SelfInteger(5).toString());

    const resendKeyword = new KeywordMessageNode(
      new ResendNode("resend"),
      ["x:", "Y:"],
      [new IntegerNode(1), new IntegerNode(2)],
    );
    const xKeyword = new DataSlotNode(
      "x",
      "=",
      new RegularObjectNode(null, new CodeNode([resendKeyword])),
    );
    const method = new RegularObjectNode(
      null,
      new CodeNode([
        new BinaryMessageNode(
          new UnaryMessageNode(null, "a"),
          "+",
          new UnaryMessageNode(null, "b"),
        ),
      ]),
    );
    const slot = new KeywordSlotNode(["x:", "Y:"], method, ["a", "b"]);
    const parent = new ParentSlotNode("p", "=", new RegularObjectNode([slot]));
    expect(
      interpreter
        .interpret(
          new CodeNode([new UnaryMessageNode(new RegularObjectNode([parent, xKeyword]), "x")]),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
  });

  it("supports resend in blocks", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(
      interpreter
        .interpret(p.parse("_AddSlots: (|x<-1|). _AddSlots: (|p*=(|x <- 2|)|). [resend.x] value"))
        .toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "_AddSlots: (| + = ( |:arg| 0 ) |) _AddSlots: (| p* = (| + = ( |:arg| arg ) |) |). [resend.+ 3] value",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "_AddSlots: (| x: a = ( | | 0 ) |) _AddSlots: (| p* = (| x: a = ( | | a ) |) |). [resend.x: 3] value",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "_AddSlots: (|x<-1|). _AddSlots: (|p*=(|x <- 2|)|). [[[resend.x] value] value] value",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(2).toString());
  });
});

describe("non-local returns", () => {
  it("returns from basic and nested blocks", () => {
    const interpreter = new Interpreter();
    const code = new CodeNode([new IntegerNode(2)]);
    code.setHasCaret(true);
    expect(
      interpreter
        .interpret(new CodeNode([new UnaryMessageNode(new BlockNode(null, code), "value")]))
        .toString(),
    ).toBe(new SelfInteger(2).toString());

    const inner = new CodeNode([new IntegerNode(2)]);
    inner.setHasCaret(true);
    const value = new UnaryMessageNode(new BlockNode(null, inner), "value");
    expect(
      interpreter
        .interpret(
          new CodeNode([
            new UnaryMessageNode(
              new BlockNode(null, new CodeNode([value, new IntegerNode(9)])),
              "value",
            ),
          ]),
        )
        .toString(),
    ).toBe(new SelfInteger(2).toString());
  });

  it("supports returns in messages", () => {
    const interpreter = new Interpreter();
    const inner = new CodeNode([new IntegerNode(1)]);
    inner.setHasCaret(true);
    const returnBlock = new UnaryMessageNode(new BlockNode(null, inner), "value");
    expect(
      interpreter
        .interpret(new CodeNode([new UnaryMessageNode(returnBlock, "badMessage")]))
        .toString(),
    ).toBe(new SelfInteger(1).toString());

    const inner2 = new CodeNode([new IntegerNode(2)]);
    inner2.setHasCaret(true);
    const returnBlock2 = new UnaryMessageNode(new BlockNode(null, inner2), "value");
    expect(
      interpreter
        .interpret(new CodeNode([new BinaryMessageNode(returnBlock, "+", returnBlock2)]))
        .toString(),
    ).toBe(new SelfInteger(1).toString());
  });

  it("errors when running a block after its method returned", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expectSelfError(
      () => interpreter.interpret(p.parse("(| m = (| | [^2]) |) m value")),
      Messages.ENCLOSING_METHOD_HAS_RETURNED,
    );
    expectSelfError(
      () => interpreter.interpret(p.parse("(| m = (| | [2]) |) m value")),
      Messages.ENCLOSING_METHOD_HAS_RETURNED,
    );
    expectSelfError(
      () =>
        interpreter.interpret(
          p.parse("(|x = (| | y value: 2 With: 3). y = (| | [|:a. :b| a + b]) |) x"),
        ),
      Messages.ENCLOSING_METHOD_HAS_RETURNED,
    );
  });
});

describe("object primitives", () => {
  it("adds and defines slots", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(interpreter.interpret(p.parse("() _AddSlots: (|x=2|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(2), true)]]),
      }).toString(),
    );
    expect(interpreter.interpret(p.parse("(|old = 1|) _Define: (|new = 2|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["new", new SelfSlot("new", new SelfInteger(2), true)]]),
      }).toString(),
    );
    expect(interpreter.interpret(p.parse("(|x = 1|) _RemoveSlot: 'x'")).toString()).toBe(
      new SelfObject().toString(),
    );
  });

  it("assigns data and parent slots", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(interpreter.interpret(p.parse("((| x <- 1 |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(p.parse("((| x* <- 1 |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(p.parse("((| p* = (| x <- 1 |) |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expectSelfError(
      () => interpreter.interpret(p.parse("((| x = 1 |) x: 2) x")),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "x:"),
    );
  });

  it("clones objects", () => {
    const interpreter = new Interpreter();
    const p = parser();
    interpreter.interpret(p.parse(addPlusString));
    expect(
      interpreter
        .interpret(
          p.parse(
            "_AddSlots: (|obj1 = (|x<-1. z<-2|)|). _AddSlots: (|obj2 = obj1 _Clone|). obj2 x",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          p.parse(
            "_AddSlots: (|obj1 = (|x<-1. z<-2|)|). _AddSlots: (|obj2 = obj1 _Clone|). obj1 x: 5. obj1 x + obj2 x",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(6).toString());
    expect(
      interpreter.interpret(p.parse("_AddSlots: (|x<-2|). x _Eq: (x _Clone)")).toString(),
    ).toBe(SelfBoolean(true).toString());
  });

  it("compares identity and hashes", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(interpreter.interpret(p.parse("1 _Eq: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(p.parse("1 _Eq: 10")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(p.parse("1 _Eq: 1.0")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(p.parse("() _Eq: ()")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(
      interpreter.interpret(p.parse("1 _IdentityHash _Eq: 1.0 _IdentityHash")).toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(interpreter.interpret(p.parse("5 _IdentityHash _Eq: 5 _IdentityHash")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
  });

  it("checks strings and runs code in context", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(
      interpreter.interpret(p.parse("'testString' _IsStringIfFalse: [badMessage]")).toString(),
    ).toBe(new SelfString("testString").toString());
    expect(interpreter.interpret(p.parse("123 _IsStringIfFalse: [1. 2. 3]")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
    const receiver = new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(1))]);
    const message = new KeywordMessageNode(
      receiver,
      ["_RunCodeInContext:"],
      [new StringNode("x + 2")],
    );
    interpreter.interpret(p.parse(addPlusString));
    expect(interpreter.interpret(new CodeNode([message])).toString()).toBe(
      new SelfInteger(3).toString(),
    );
  });

  it("supports relation primitives and IfFail", () => {
    const interpreter = new Interpreter();
    const p = parser();
    expect(interpreter.interpret(p.parse("1 _IntNE: 2")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(p.parse("1 _IntLT: 2")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(p.parse("1 _IntEQ: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expectSelfError(
      () => interpreter.interpret(p.parse("1 _IntAdd: ()")),
      Messages.INVALID_PRIMITIVE_OPERANDS.replace("{}", "_IntAdd:")
        .replace("{}", new SelfInteger(1).toString())
        .replace("{}", new SelfObject().toString()),
    );
  });
});
