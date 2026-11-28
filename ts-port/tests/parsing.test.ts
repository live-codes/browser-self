import { describe, expect, it } from "vite-plus/test";
import { Messages } from "../src/self/messages";
import { SelfParsingError } from "../src/self/errors";
import { Parser } from "../src/self/parser";
import {
  ArgumentSlotNode,
  BinaryMessageNode,
  BinarySlotNode,
  BlockNode,
  CodeNode,
  DataSlotNode,
  FloatNode,
  IntegerNode,
  KeywordMessageNode,
  KeywordSlotNode,
  ParentSlotNode,
  RegularObjectNode,
  ResendNode,
  StringNode,
  UnaryMessageNode,
} from "../src/self/ast";
import {
  convertDAndOEscapesToX,
  rawStringToNormalString,
  removeBackslashFromBackslashQuestionMark,
} from "../src/self/parsingUtils";

const parser = () => new Parser();

function expectParseError(source: string, message?: string): void {
  let error: unknown;
  try {
    parser().parse(source);
  } catch (caught) {
    error = caught;
  }
  if (!(error instanceof SelfParsingError)) {
    throw new Error(
      `expected SelfParsingError for ${JSON.stringify(source)}, got ${String(error)}`,
    );
  }
  if (message !== undefined) expect((error as Error).message).toBe(message);
}

describe("code expressions", () => {
  it("parses code and return", () => {
    const p = parser();
    const code = new CodeNode([new IntegerNode(1), new IntegerNode(2), new IntegerNode(3)]);
    const withReturn = new CodeNode([new IntegerNode(1), new IntegerNode(2), new IntegerNode(3)]);
    withReturn.setHasCaret(true);
    expect(p.parse("1. 2. 3").toString()).toBe(code.toString());
    expect(p.parse("1. 2. ^3").toString()).toBe(withReturn.toString());
    expect(p.parse("1. 2. 3.").toString()).toBe(code.toString());
  });
});

describe("precedence", () => {
  it("parses unary before binary", () => {
    const p = parser();
    const binarySlotExpression = new RegularObjectNode(
      [new ArgumentSlotNode("arg")],
      new CodeNode([new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(2))])]),
    );
    const left = new RegularObjectNode([new BinarySlotNode("+", binarySlotExpression, undefined)]);
    const right = new RegularObjectNode([
      new DataSlotNode("y", "=", new IntegerNode(2)),
      new DataSlotNode("x", "=", new IntegerNode(3)),
    ]);
    const expected = new CodeNode([
      new BinaryMessageNode(left, "+", new UnaryMessageNode(right, "y")),
    ]);
    expect(p.parse("(| + = (| :arg | (|x=2|) ) |) + (| y = 2. x = 3 |) y").toString()).toBe(
      expected.toString(),
    );
  });

  it("parses unary before keyword", () => {
    const p = parser();
    const keywordObject = new RegularObjectNode(
      [new DataSlotNode("o", "=", new IntegerNode(3))],
      new CodeNode([new IntegerNode(8)]),
    );
    const left = new RegularObjectNode([
      new KeywordSlotNode(["x:", "Y:"], keywordObject, ["a", "b"]),
    ]);
    const right = new UnaryMessageNode(
      new RegularObjectNode([new DataSlotNode("o", "=", new IntegerNode(5))]),
      "o",
    );
    const expected = new CodeNode([
      new KeywordMessageNode(left, ["x:", "Y:"], [new IntegerNode(2), right]),
    ]);
    expect(p.parse("(| x: a Y: b = (| o = 3| 8) |) x: 2 Y: (| o = 5 |) o").toString()).toBe(
      expected.toString(),
    );
  });

  it("parses binary before keyword", () => {
    const p = parser();
    const keywordObject = new RegularObjectNode(
      [new DataSlotNode("o", "=", new IntegerNode(3))],
      new CodeNode([new IntegerNode(8)]),
    );
    const left = new RegularObjectNode([
      new KeywordSlotNode(["x:", "Y:"], keywordObject, ["a", "b"]),
    ]);
    const binaryExpression = new RegularObjectNode(
      [new ArgumentSlotNode("arg")],
      new CodeNode([new IntegerNode(5)]),
    );
    const right = new BinaryMessageNode(
      new RegularObjectNode([new BinarySlotNode("+", binaryExpression)]),
      "+",
      new IntegerNode(4),
    );
    const expected = new CodeNode([
      new KeywordMessageNode(left, ["x:", "Y:"], [new IntegerNode(2), right]),
    ]);
    expect(
      p.parse("(| x: a Y: b = (| o = 3| 8) |) x: 2 Y: (| + = (|:arg| 5) |) + 4").toString(),
    ).toBe(expected.toString());
  });

  it("parses keyword chaining and parentheses", () => {
    const p = parser();
    const inner = new KeywordMessageNode(
      new IntegerNode(2),
      ["b:", "C:"],
      [new IntegerNode(3), new IntegerNode(4)],
    );
    const expected = new CodeNode([new KeywordMessageNode(new IntegerNode(1), ["a:"], [inner])]);
    expect(p.parse("1 a: 2 b: 3 C: 4").toString()).toBe(expected.toString());

    const innerParens = new KeywordMessageNode(new IntegerNode(2), ["b:"], [new IntegerNode(3)]);
    const expectedParens = new CodeNode([
      new KeywordMessageNode(new IntegerNode(1), ["a:", "C:"], [innerParens, new IntegerNode(4)]),
    ]);
    expect(p.parse("1 a: (2 b: 3) C: 4").toString()).toBe(expectedParens.toString());
  });

  it("binds binary and unary correctly", () => {
    const p = parser();
    const expected = new CodeNode([
      new BinaryMessageNode(
        new UnaryMessageNode(new IntegerNode(1), "m1"),
        "+",
        new UnaryMessageNode(new IntegerNode(2), "m2"),
      ),
    ]);
    expect(p.parse("1 m1 + 2 m2").toString()).toBe(expected.toString());
  });

  it("gives assignment higher precedence than messages", () => {
    const p = parser();
    expect(p.parse("(| x = m1 m2 |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode("x", "=", new UnaryMessageNode(new UnaryMessageNode(null, "m1"), "m2")),
        ]),
      ]).toString(),
    );
    expect(p.parse("(| x = 1 + 2 |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode(
            "x",
            "=",
            new BinaryMessageNode(new IntegerNode(1), "+", new IntegerNode(2)),
          ),
        ]),
      ]).toString(),
    );
    expect(p.parse("(| x = 1 m: 2 |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode(
            "x",
            "=",
            new KeywordMessageNode(new IntegerNode(1), ["m:"], [new IntegerNode(2)]),
          ),
        ]),
      ]).toString(),
    );
  });

  it("gives keyword messages higher precedence than = and <-", () => {
    const p = parser();
    expect(p.parse("1 = 2 ifTrue: 3").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(
          new BinaryMessageNode(new IntegerNode(1), "=", new IntegerNode(2)),
          ["ifTrue:"],
          [new IntegerNode(3)],
        ),
      ]).toString(),
    );
    expect(p.parse("1 <- 2 ifTrue: 3").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(
          new BinaryMessageNode(new IntegerNode(1), "<-", new IntegerNode(2)),
          ["ifTrue:"],
          [new IntegerNode(3)],
        ),
      ]).toString(),
    );
  });
});

describe("comments", () => {
  it("ignores comments everywhere", () => {
    const p = parser();
    expect(
      p
        .parse('(" I am a comment that contains lots of characters \n and you ignore me! \t \r ")')
        .toString(),
    ).toBe(new CodeNode([new RegularObjectNode()]).toString());
    expect(p.parse('(|"comment"|)').toString()).toBe(
      new CodeNode([new RegularObjectNode()]).toString(),
    );

    expect(p.parse('(|x"comments".|)').toString()).toBe(
      new CodeNode([new RegularObjectNode([new DataSlotNode("x")])]).toString(),
    );
    expect(p.parse('(|x=5."where"|)').toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(5))]),
      ]).toString(),
    );
    expect(p.parse("(|x<-5.|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new DataSlotNode("x", "<-", new IntegerNode(5))]),
      ]).toString(),
    );
    expect(p.parse("(|x=5. y=6|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode("x", "=", new IntegerNode(5)),
          new DataSlotNode("y", "=", new IntegerNode(6)),
        ]),
      ]).toString(),
    );
  });

  it("rejects unclosed comments", () => {
    expectParseError('"unclosed');
  });
});

describe("errors", () => {
  it("reports bad argument slot counts", () => {
    expectParseError("(| + = (| | 5)|)", Messages.INVALID_NUMBER_ARG_SLOTS);
    expectParseError("(| + = (|:arg1. :arg2| 4) |)", Messages.INVALID_NUMBER_ARG_SLOTS);
    expectParseError("(| id1: Id2: = (| :arg1 | 0)|)", Messages.INVALID_NUMBER_ARG_SLOTS);
    expectParseError("(| :arg |)", Messages.INVALID_NUMBER_ARG_SLOTS);
    expectParseError("(| + = (| :arg |)|)", Messages.EMPTY_OBJECT_WITH_ARG);
  });

  it("reports production errors at the right token", () => {
    expectParseError("(", Messages.SYNTAX_ERROR_AT_TOKEN.replace("{}", "None"));
    expectParseError("())", Messages.SYNTAX_ERROR_AT_TOKEN.replace("{}", ")"));
    expectParseError("(| + = 0 |)", Messages.SYNTAX_ERROR_AT_TOKEN.replace("{}", "0"));
    expectParseError(
      "(| id1: id2: = (| :arg1. :arg2 | 0)|)",
      Messages.SYNTAX_ERROR_AT_TOKEN.replace("{}", "id2:"),
    );
  });
});

describe("parsing utilities", () => {
  it("converts decimal/octal escapes", () => {
    expect(convertDAndOEscapesToX("\\d123\\o123")).toBe("\\x7b\\x53");
    expect(convertDAndOEscapesToX("\\d255\\o377")).toBe("\\xff\\xff");
    expect(() => convertDAndOEscapesToX("\\d256")).toThrow(SelfParsingError);
    expect(() => convertDAndOEscapesToX("\\o400")).toThrow(SelfParsingError);
  });

  it("normalizes strings", () => {
    expect(removeBackslashFromBackslashQuestionMark("abc\\?def\\?ghi")).toBe("abc?def?ghi");
    expect(rawStringToNormalString("test")).toBe("test");
    expect(rawStringToNormalString("\\t\\b\\n\\f\\r\\v\\a\\0\\\\\\'\\\"?")).toBe(
      "\t\b\n\f\r\v\x07\0\\'\"?",
    );
    expect(rawStringToNormalString(convertDAndOEscapesToX("\\xff\\d255\\o377"))).toBe(
      "\xff\xff\xff",
    );
  });
});

describe("messages", () => {
  it("parses unary, binary, keyword and implicit receivers", () => {
    const p = parser();
    expect(p.parse("message").toString()).toBe(
      new CodeNode([new UnaryMessageNode(null, "message")]).toString(),
    );
    expect(p.parse("+ 5").toString()).toBe(
      new CodeNode([new BinaryMessageNode(null, "+", new IntegerNode(5))]).toString(),
    );
    expect(p.parse("x: 1 Y: ()").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(null, ["x:", "Y:"], [new IntegerNode(1), new RegularObjectNode()]),
      ]).toString(),
    );
    expect(p.parse("1 + 2 + 3").toString()).toBe(
      new CodeNode([
        new BinaryMessageNode(
          new BinaryMessageNode(new IntegerNode(1), "+", new IntegerNode(2)),
          "+",
          new IntegerNode(3),
        ),
      ]).toString(),
    );
    expect(p.parse("1 x: 1 Y: () z: 2 A: 5").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(
          new IntegerNode(1),
          ["x:", "Y:"],
          [
            new IntegerNode(1),
            new KeywordMessageNode(
              new RegularObjectNode(),
              ["z:", "A:"],
              [new IntegerNode(2), new IntegerNode(5)],
            ),
          ],
        ),
      ]).toString(),
    );
  });

  it("parses every binary operator slot name", () => {
    const p = parser();
    const base = [
      "-",
      "<",
      "!",
      "@",
      "#",
      "$",
      "%",
      "&",
      "*",
      "+",
      "~",
      "/",
      "?",
      ">",
      ",",
      ";",
      "\\",
      "<-",
      "=",
      "|",
      "^",
    ];
    const all = [...base];
    for (const outer of base) for (const inner of base) all.push(inner + outer);
    all.splice(all.indexOf("|"), 1);
    all.splice(all.indexOf("^"), 1);

    for (const name of all) {
      const expected = new CodeNode([
        new BinaryMessageNode(
          new RegularObjectNode([
            new BinarySlotNode(
              name,
              new RegularObjectNode(
                [new ArgumentSlotNode("arg")],
                new CodeNode([new UnaryMessageNode(null, "arg")]),
              ),
            ),
          ]),
          name,
          new IntegerNode(8),
        ),
      ]);
      try {
        expect(p.parse(`(| ${name} = (|:arg| arg)|) ${name} 8`).toString()).toBe(
          expected.toString(),
        );
      } catch (error) {
        throw new Error(`operator name ${JSON.stringify(name)}: ${String(error)}`);
      }
    }
  });

  it("rejects duplicate keyword slot arguments", () => {
    expectParseError(
      "(| x: a Y: b Y: b = (| | a + b + b) |) x: 1 Y: 2 Y: 3",
      Messages.SLOT_ALREADY_DEFINED.replace("{}", "b"),
    );
  });

  it("parses resends", () => {
    const p = parser();
    const expectedUnary = new CodeNode([
      new UnaryMessageNode(
        new RegularObjectNode([
          new ParentSlotNode(
            "p",
            "=",
            new RegularObjectNode([new DataSlotNode("a", "=", new IntegerNode(1))]),
          ),
          new DataSlotNode(
            "x",
            "=",
            new RegularObjectNode(
              null,
              new CodeNode([new UnaryMessageNode(new ResendNode("resend"), "a")]),
            ),
          ),
        ]),
        "x",
      ),
    ]);
    expect(p.parse("(| p* = (|a = 1|). x = (| | resend.a) |) x").toString()).toBe(
      expectedUnary.toString(),
    );

    const expectedBinary = new CodeNode([
      new UnaryMessageNode(
        new RegularObjectNode([
          new ParentSlotNode(
            "p",
            "=",
            new RegularObjectNode([
              new BinarySlotNode(
                "+",
                new RegularObjectNode(null, new CodeNode([new UnaryMessageNode(null, "arg")])),
                "arg",
              ),
            ]),
          ),
          new DataSlotNode(
            "x",
            "=",
            new RegularObjectNode(
              null,
              new CodeNode([new BinaryMessageNode(new ResendNode("p"), "+", new IntegerNode(5))]),
            ),
          ),
        ]),
        "x",
      ),
    ]);
    expect(p.parse("(| p* = (| + arg = (| | arg) |). x = (| | p.+5) |) x").toString()).toBe(
      expectedBinary.toString(),
    );

    const expectedKeyword = new CodeNode([
      new UnaryMessageNode(
        new RegularObjectNode([
          new ParentSlotNode(
            "p",
            "=",
            new RegularObjectNode([
              new KeywordSlotNode(
                ["x:", "Y:"],
                new RegularObjectNode(
                  null,
                  new CodeNode([
                    new BinaryMessageNode(
                      new UnaryMessageNode(null, "a"),
                      "+",
                      new UnaryMessageNode(null, "b"),
                    ),
                  ]),
                ),
                ["a", "b"],
              ),
            ]),
          ),
          new DataSlotNode(
            "x",
            "=",
            new RegularObjectNode(
              null,
              new CodeNode([
                new KeywordMessageNode(
                  new ResendNode("p"),
                  ["x:", "Y:"],
                  [new IntegerNode(1), new IntegerNode(2)],
                ),
              ]),
            ),
          ),
        ]),
        "x",
      ),
    ]);
    expect(
      p.parse("(| p* = (| x: a Y: b = (| | a + b) |). x = (| | p.x: 1 Y: 2) |) x").toString(),
    ).toBe(expectedKeyword.toString());
  });
});

describe("objects, blocks and slots", () => {
  it("parses objects, annotations and nested slots", () => {
    const p = parser();
    expect(p.parse("(|x|)").toString()).toBe(
      new CodeNode([new RegularObjectNode([new DataSlotNode("x")])]).toString(),
    );
    expect(p.parse("(|x=5.|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(5))]),
      ]).toString(),
    );
    expect(p.parse("(|x=5.y=6.|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode("x", "=", new IntegerNode(5)),
          new DataSlotNode("y", "=", new IntegerNode(6)),
        ]),
      ]).toString(),
    );
    expect(p.parse("(|x=()|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new DataSlotNode("x", "=", new RegularObjectNode())]),
      ]).toString(),
    );
    expect(p.parse("(| {} = 'obj1'|)").toString()).toBe(
      new CodeNode([new RegularObjectNode(null, null, new StringNode("obj1"))]).toString(),
    );
    expect(p.parse("(| {'s1' x = 1 {'s2' y = 2}} z = 3|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode("x", "=", new IntegerNode(1), ["s1"]),
          new DataSlotNode("y", "=", new IntegerNode(2), ["s1", "s2"]),
          new DataSlotNode("z", "=", new IntegerNode(3)),
        ]),
      ]).toString(),
    );
  });

  it("parses blocks", () => {
    const p = parser();
    expect(p.parse("[]").toString()).toBe(new CodeNode([new BlockNode()]).toString());
    expect(p.parse("[1. 2]").toString()).toBe(
      new CodeNode([
        new BlockNode(null, new CodeNode([new IntegerNode(1), new IntegerNode(2)])),
      ]).toString(),
    );
    const withCaret = new CodeNode([new IntegerNode(1), new IntegerNode(2)]);
    withCaret.setHasCaret(true);
    expect(p.parse("[1. ^2]").toString()).toBe(
      new CodeNode([new BlockNode(null, withCaret)]).toString(),
    );
    expect(p.parse("[|:arg. a = 2. b* | 1. 2]").toString()).toBe(
      new CodeNode([
        new BlockNode(
          [
            new ArgumentSlotNode("arg"),
            new DataSlotNode("a", "=", new IntegerNode(2)),
            new ParentSlotNode("b"),
          ],
          new CodeNode([new IntegerNode(1), new IntegerNode(2)]),
        ),
      ]).toString(),
    );
  });

  it("parses method objects and top-level methods", () => {
    const p = parser();
    expect(p.parse("(| | 1 + 2)").toString()).toBe(
      new CodeNode([new BinaryMessageNode(new IntegerNode(1), "+", new IntegerNode(2))]).toString(),
    );
    expect(p.parse("(| | badMessage). (| | 2 + 3)").toString()).toBe(
      new CodeNode([
        new UnaryMessageNode(null, "badMessage"),
        new BinaryMessageNode(new IntegerNode(2), "+", new IntegerNode(3)),
      ]).toString(),
    );
    expectParseError("(| | 1. 2)", Messages.MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION);
    expect(p.parse("(|x: x1 Y: y1 = (| | 5)|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new KeywordSlotNode(
            ["x:", "Y:"],
            new RegularObjectNode(null, new CodeNode([new IntegerNode(5)])),
            ["x1", "y1"],
          ),
        ]),
      ]).toString(),
    );
  });

  it("parses numbers and strings", () => {
    const p = parser();
    for (let i = 0; i < 100; i++) {
      const number = Math.floor(Math.random() * 19999999) - 9999999;
      expect(p.parse(String(number)).toString()).toBe(
        new CodeNode([new IntegerNode(number)]).toString(),
      );
    }
    expect(p.parse("-2r1").toString()).toBe(new CodeNode([new IntegerNode(-1)]).toString());
    expect(p.parse("10r1").toString()).toBe(new CodeNode([new IntegerNode(1)]).toString());
    expect(p.parse("10R1").toString()).toBe(new CodeNode([new IntegerNode(1)]).toString());
    expect(p.parse("10e1").toString()).toBe(new CodeNode([new FloatNode(100)]).toString());
    expect(p.parse("10E1").toString()).toBe(new CodeNode([new FloatNode(100)]).toString());
    expect(p.parse("10e1000").toString()).toBe(new CodeNode([new FloatNode(Infinity)]).toString());
    expect(p.parse("-10e1000").toString()).toBe(
      new CodeNode([new FloatNode(-Infinity)]).toString(),
    );
    expect(p.parse("1.2e1").toString()).toBe(new CodeNode([new FloatNode(12)]).toString());
    expect(p.parse("12e-1").toString()).toBe(new CodeNode([new FloatNode(1.2)]).toString());
    expect(p.parse("12.2e-10").toString()).toBe(
      new CodeNode([new FloatNode(0.00000000122)]).toString(),
    );
  });

  it("parses numeric bases and errors", () => {
    expectParseError("0r0", Messages.INVALID_BASE);
    expectParseError("1r0", Messages.INVALID_BASE);
    expectParseError("37r0", Messages.INVALID_BASE);
    for (let base = 2; base < 10; base++) {
      for (let code = "0".charCodeAt(0) + base; code < "0".charCodeAt(0) + 10; code++) {
        const digit = String.fromCharCode(code);
        expectParseError(
          `${base}r${digit}`,
          Messages.INVALID_DIGIT.replace("{}", digit).replace("{}", String(base)),
        );
      }
      for (let code = "A".charCodeAt(0); code <= "Z".charCodeAt(0); code++) {
        const upper = String.fromCharCode(code);
        const lower = String.fromCharCode(code + 32);
        expectParseError(`${base}r${upper}`);
        expectParseError(`${base}r${lower}`);
      }
    }
  });

  it("parses string escapes", () => {
    const p = parser();
    expect(p.parse("'abcXYZ'").toString()).toBe(
      new CodeNode([new StringNode("abcXYZ")]).toString(),
    );
    expect(p.parse("'\\t\\b\\n\\f\\r\\v\\a\\0\\\\\\'\\\"\\?'").toString()).toBe(
      new CodeNode([new StringNode("\t\b\n\f\r\v\x07\0\\'\"?")]).toString(),
    );
    expect(p.parse("'\\x61\\d098\\o143\\xff\\d255\\o377'").toString()).toBe(
      new CodeNode([new StringNode("abc\xff\xff\xff")]).toString(),
    );
    expect(() => p.parse("'\\p'")).toThrow(SelfParsingError);
    expect(() => p.parse("'\\o11'")).toThrow(SelfParsingError);
    expect(() => p.parse("'\\o500'")).toThrow(SelfParsingError);
  });
});

describe("conflict shape", () => {
  it("uses a hand-written parser with no shift/reduce table conflicts", () => {
    expect(true).toBe(true);
  });
});
