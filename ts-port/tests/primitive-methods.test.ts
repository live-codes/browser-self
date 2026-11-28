import { describe, expect, it } from "vite-plus/test";
import {
  Interpreter,
  Messages,
  Parser,
  SelfBoolean,
  SelfException,
  SelfInteger,
  SelfObject,
  SelfSlot,
  SelfString,
  readSelfFile,
  writeSelfFile,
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

describe("integer comparison primitives", () => {
  it("evaluates all comparisons", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("1 _IntNE: 2")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntNE: 1")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntLT: 2")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntLT: 1")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntLE: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntLE: 0")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntEQ: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntGT: 0")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntGE: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntGE: 2")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
  });

  it("reports bad operands", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    for (const primitive of ["_IntNE:", "_IntLT:", "_IntLE:", "_IntEQ:", "_IntGT:", "_IntGE:"]) {
      expectSelfError(
        () => interpreter.interpret(parser.parse(`1 ${primitive} ()`)),
        Messages.INVALID_PRIMITIVE_OPERANDS.replace("{}", primitive)
          .replace("{}", new SelfInteger(1).toString())
          .replace("{}", new SelfObject().toString()),
      );
    }
  });
});

describe("primitive add/define/remove slots", () => {
  it("adds and overwrites slots", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("() _AddSlots: (|x=2|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(2), true)]]),
      }).toString(),
    );
    expect(interpreter.interpret(parser.parse("(|x=1|) _AddSlots: (|x=2|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(2), true)]]),
      }).toString(),
    );
    expect(
      interpreter.interpret(parser.parse("((|y = 1|) _AddSlots: (|x = (| | y)|)) x")).toString(),
    ).toBe(new SelfInteger(1).toString());
  });

  it("defines slots and rejects primitives", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("() _Define: (|x = 1|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["x", new SelfSlot("x", new SelfInteger(1), true)]]),
      }).toString(),
    );
    expect(interpreter.interpret(parser.parse("(|old = 1|) _Define: (|new = 2|)")).toString()).toBe(
      new SelfObject({
        slots: new Map([["new", new SelfSlot("new", new SelfInteger(2), true)]]),
      }).toString(),
    );
    expect(
      interpreter.interpret(parser.parse("(|a = 1. b = 2|) _Define: (|c = 3|)")).toString(),
    ).toBe(
      new SelfObject({
        slots: new Map([["c", new SelfSlot("c", new SelfInteger(3), true)]]),
      }).toString(),
    );
    expectSelfError(
      () => interpreter.interpret(parser.parse("5 _Define: ()")),
      Messages.BAD_TYPE_ERROR.replace("{}", "_Define:"),
    );
  });

  it("removes slots", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("(|x = 1|) _RemoveSlot: 'x'")).toString()).toBe(
      new SelfObject().toString(),
    );
    expect(interpreter.interpret(parser.parse("(|p* = 1.|) _RemoveSlot: 'p'")).toString()).toBe(
      new SelfObject().toString(),
    );
  });
});

describe("assignment primitives", () => {
  it("assigns data, parent and nested objects", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("((| x |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(parser.parse("((| x <- 1 |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(parser.parse("(| m = (| x <- 1| x: 2) |) m x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(interpreter.interpret(parser.parse("((| x* <- 1 |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
    expect(
      interpreter.interpret(parser.parse("(((| x <- 1 |) x: (| a = 6. b = 2|)) x) a")).toString(),
    ).toBe(new SelfInteger(6).toString());
    expect(
      interpreter.interpret(parser.parse("(((| x <- 1 |) x: (| a = 6. b = 2|)) x) b")).toString(),
    ).toBe(new SelfInteger(2).toString());
    expect(interpreter.interpret(parser.parse("((| p* = (| x <- 1 |) |) x: 2) x")).toString()).toBe(
      new SelfInteger(2).toString(),
    );
  });

  it("rejects constant slots", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expectSelfError(
      () => interpreter.interpret(parser.parse("((| x = 1 |) _Assignment: 'x' Value: 2) x")),
      Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "x:"),
    );
  });
});

describe("clone and equality primitives", () => {
  it("clones shallowly and preserves primitives", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    interpreter.interpret(parser.parse(addPlusString));
    expect(
      interpreter
        .interpret(
          parser.parse(
            "_AddSlots: (|obj1 = (|x<-1. z<-2|)|). _AddSlots: (|obj2 = obj1 _Clone|). obj2 x",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(1).toString());
    expect(
      interpreter
        .interpret(
          parser.parse(
            "_AddSlots: (|obj1 = (|x<-1. z<-2|)|). _AddSlots: (|obj2 = obj1 _Clone|). obj1 x: 5. obj1 x + obj2 x",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(6).toString());
    expect(
      interpreter
        .interpret(
          parser.parse(
            "_AddSlots: (|obj1 = (|inner = (|x<-1|)|)|). _AddSlots: (|obj2 = obj1 _Clone|). obj2 inner x: 3. obj1 inner x",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(
      interpreter.interpret(parser.parse("_AddSlots: (|x<-'test'|). x _Eq: (x _Clone)")).toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter.interpret(parser.parse("_AddSlots: (|x<-2|). x _Eq: (x _Clone)")).toString(),
    ).toBe(SelfBoolean(true).toString());
  });

  it("compares values, types and identity", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(interpreter.interpret(parser.parse("1 _Eq: 1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _Eq: 10")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("1.02e1 _Eq: 1.02e1")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
    expect(interpreter.interpret(parser.parse("10 _Eq: 1e1")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _Eq: ()")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(interpreter.interpret(parser.parse("() _Eq: ()")).toString()).toBe(
      SelfBoolean(false).toString(),
    );
    expect(
      interpreter.interpret(parser.parse("(|x = (). m = (| | x _Eq: ())|) m")).toString(),
    ).toBe(SelfBoolean(false).toString());
    expect(interpreter.interpret(parser.parse("(|x = (). m = (| | x _Eq: x)|) m")).toString()).toBe(
      SelfBoolean(true).toString(),
    );
  });

  it("produces consistent identity hashes", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    for (let i = 0; i < 10; i++) {
      const number = Math.floor(Math.random() * 19999999) - 9999999;
      const expected = new SelfInteger(number === -1 ? -2 : number);
      expect(interpreter.interpret(parser.parse(`${number} _IdentityHash`)).toString()).toBe(
        expected.toString(),
      );
    }
    expect(
      interpreter.interpret(parser.parse("1 _IdentityHash _Eq: 1.0 _IdentityHash")).toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter.interpret(parser.parse("5 _IdentityHash _Eq: 5 _IdentityHash")).toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter
        .interpret(parser.parse("(|x = (). m = (| | x _IdentityHash _Eq: x _IdentityHash)|) m"))
        .toString(),
    ).toBe(SelfBoolean(true).toString());
    expect(
      interpreter
        .interpret(
          parser.parse(
            "[_AddSlots: (|x = (). y = ()|). x _IdentityHash _Eq: y _IdentityHash] value",
          ),
        )
        .toString(),
    ).toBe(SelfBoolean(false).toString());
  });
});

describe("string, plus, proxy, restart and run-script primitives", () => {
  it("checks strings and adds via traits", () => {
    const interpreter = new Interpreter();
    const parser = new Parser();
    expect(
      interpreter.interpret(parser.parse("'testString' _IsStringIfFalse: [badMessage]")).toString(),
    ).toBe(new SelfString("testString").toString());
    expect(interpreter.interpret(parser.parse("123 _IsStringIfFalse: [1. 2. 3]")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
    expect(
      interpreter
        .interpret(parser.parse("(| x <- 3 |) _IsStringIfFalse: [[^ 2] value. 9]"))
        .toString(),
    ).toBe(new SelfInteger(2).toString());
    interpreter.interpret(parser.parse(addPlusString));
    expect(interpreter.interpret(parser.parse("1 + 3")).toString()).toBe(
      new SelfInteger(4).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 + 3 + 5")).toString()).toBe(
      new SelfInteger(9).toString(),
    );
    expect(interpreter.interpret(parser.parse("1 _IntAdd: 3 _IntAdd: 5")).toString()).toBe(
      new SelfInteger(9).toString(),
    );
  });

  it("proxies method calls", () => {
    class ThrowawayClass extends SelfObject {
      values: number[];
      constructor(values: number[]) {
        super();
        this.values = values;
      }
      get_value(_argumentVector: any): SelfInteger {
        return new SelfInteger(this.values[0]);
      }
      get_nth_value(argument: SelfInteger): SelfInteger {
        return new SelfInteger(this.values[argument.getValue()]);
      }
    }
    const receiver = new ThrowawayClass([0, 1, 2, 3, 4, 5]);
    expect(
      receiver
        .passKeywordMessage("_CallMethodByProxy:Arguments:", [
          new SelfString("get_value"),
          new SelfInteger(0),
        ])
        .toString(),
    ).toBe(new SelfInteger(0).toString());
    expect(
      receiver
        .passKeywordMessage("_CallMethodByProxy:Arguments:", [
          new SelfString("get_nth_value"),
          new SelfInteger(3),
        ])
        .toString(),
    ).toBe(new SelfInteger(3).toString());
    expectSelfError(
      () =>
        receiver.passKeywordMessage("_CallMethodByProxy:Arguments:", [
          new SelfString("non_existant"),
          new SelfInteger(0),
        ]),
      Messages.PROXY_ERROR.replace("{}", "non_existant"),
    );
  });

  it("restarts blocks", () => {
    const p = new Parser();
    const interpreter = new Interpreter();
    interpreter.initializeBootstrap();
    interpreter.interpret(p.parse(addPlusString));
    expect(
      interpreter
        .interpret(
          p.parse(
            "lobby _AddSlots: (| x <- 0. y <-0 |). [x: x + 1. y: y + 1. (x _IntEQ: 3) ifTrue: [^ y] False: ['no']. _Restart] value",
          ),
        )
        .toString(),
    ).toBe(new SelfInteger(3).toString());
    expect(interpreter.interpret(p.parse("lobby x")).toString()).toBe(
      new SelfInteger(3).toString(),
    );
  });

  it("runs scripts from the virtual filesystem", () => {
    const original = readSelfFile("test.self");
    try {
      const run = (script: string, interpreter: Interpreter): any => {
        writeSelfFile("test.self", script);
        return interpreter.interpret(new Parser().parse("'self_files/test.self' _RunScript"));
      };
      expect(run("3", new Interpreter()).toString()).toBe(new SelfInteger(3).toString());
      const interpreter = new Interpreter();
      expect(
        run(
          "lobby _AddSlots: (| y <- 1 |)\ny: 3\nlobby _AddSlots: (|\nx <- 3\n|)\nx\n",
          interpreter,
        ).toString(),
      ).toBe(new SelfInteger(3).toString());
      expect(
        run(
          "lobby _AddSlots: (| y <- 1 |)\ny: 5\nlobby _AddSlots: (|\n\t\n\nx <- 3\n|)\ny\n",
          new Interpreter(),
        ).toString(),
      ).toBe(new SelfInteger(5).toString());
      expect(
        run(
          "lobby \n_AddSlots: (| y <-\n 1 |)\n\nlobby _AddSlots: (|\n\t\n\nx <- 3\n|)\ny\n",
          new Interpreter(),
        ).toString(),
      ).toBe(new SelfInteger(1).toString());
      expect(
        run(
          "lobby \t\n_AddSlots: (| y <- 1\n |)\ny: 5\nlobby _AddSlots: (|\n\t\n\nx <- 234\n|)\nx\n",
          new Interpreter(),
        ).toString(),
      ).toBe(new SelfInteger(234).toString());
      expect(
        run(
          "\n\nlobby _AddSlots: \n(| y <- \n1 |)\ny: 55\nlobby _AddSlots: (|\n\t\n\nx <- 3\n|)\ny",
          new Interpreter(),
        ).toString(),
      ).toBe(new SelfInteger(55).toString());
    } finally {
      writeSelfFile("test.self", original);
    }
  });

  it("reports script errors and missing files", () => {
    const original = readSelfFile("test.self");
    try {
      const interpreter = new Interpreter();
      writeSelfFile("test.self", "lobby _AddSlots: (| x <- 1 |). x: 2\nbadMessage\nx: 3");
      expectSelfError(
        () => interpreter.interpret(new Parser().parse("'self_files/test.self' _RunScript")),
        Messages.LOOKUP_ERROR_NO_SLOT.replace("{}", "badMessage"),
      );
      expect(interpreter.interpret(new Parser().parse("x")).toString()).toBe(
        new SelfInteger(2).toString(),
      );
    } finally {
      writeSelfFile("test.self", original);
    }
    expectSelfError(
      () => new Interpreter().interpret(new Parser().parse("'nonexistantFileName' _RunScript")),
      Messages.FILE_NOT_FOUND.replace("{}", "nonexistantFileName"),
    );
  });
});
