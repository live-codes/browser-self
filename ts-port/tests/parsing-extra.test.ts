import { describe, expect, it } from "vite-plus/test";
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
  Parser,
  RegularObjectNode,
  StringNode,
  UnaryMessageNode,
} from "../src/self";

const parser = () => new Parser();

describe("remaining parsing cases", () => {
  it("parses the all-left/right precedence example", () => {
    const p = parser();
    const keywordObject = new RegularObjectNode(
      [new DataSlotNode("o", "=", new IntegerNode(55))],
      new CodeNode([new UnaryMessageNode(null, "b")]),
    );
    const keywordSlot = new KeywordSlotNode(["s:", "D:"], keywordObject, ["a", "b"]);
    const keywordExpression = new RegularObjectNode([keywordSlot]);
    const middle = new RegularObjectNode(
      [new ArgumentSlotNode("arg")],
      new CodeNode([keywordExpression]),
    );
    const binaryExpression = new RegularObjectNode([new BinarySlotNode("+", middle)]);
    const unaryReceiver = new RegularObjectNode([new DataSlotNode("x", "=", binaryExpression)]);
    const expected = new CodeNode([
      new KeywordMessageNode(
        new BinaryMessageNode(new UnaryMessageNode(unaryReceiver, "x"), "+", new IntegerNode(3)),
        ["s:", "D:"],
        [new IntegerNode(1), new IntegerNode(88)],
      ),
    ]);
    expect(
      p
        .parse("(| x = (| + = (|:arg| (| s: a D: b = (| o = 55 | b) |) ) |) |) x + 3 s: 1 D: 88")
        .toString(),
    ).toBe(expected.toString());
  });

  it("parses keyword ambiguity chains", () => {
    const p = parser();
    const inner = new KeywordMessageNode(
      new RegularObjectNode(),
      ["z:", "A:"],
      [new IntegerNode(2), new IntegerNode(5)],
    );
    expect(p.parse("1 x: 1 Y: () z: 2 A: 5").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(new IntegerNode(1), ["x:", "Y:"], [new IntegerNode(1), inner]),
      ]).toString(),
    );
    const binary = new BinaryMessageNode(new IntegerNode(1), "+", new IntegerNode(2));
    const innerBinary = new KeywordMessageNode(
      binary,
      ["z:", "A:"],
      [new RegularObjectNode(), new IntegerNode(5)],
    );
    expect(p.parse("1 x: 1 Y: 1 + 2 z: () A: 5").toString()).toBe(
      new CodeNode([
        new KeywordMessageNode(new IntegerNode(1), ["x:", "Y:"], [new IntegerNode(1), innerBinary]),
      ]).toString(),
    );
  });

  it("parses binary message syntactic sugar", () => {
    const p = parser();
    const expected = new CodeNode([
      new BinaryMessageNode(
        new RegularObjectNode([
          new BinarySlotNode(
            "+",
            new RegularObjectNode(
              [new ArgumentSlotNode("arg")],
              new CodeNode([new IntegerNode(5)]),
            ),
          ),
        ]),
        "+",
        new IntegerNode(1),
      ),
    ]);
    expect(p.parse("(| + = (|:arg| 5)|) + 1").toString()).toBe(expected.toString());
    expect(p.parse("(| + arg = (| | 5)|) + 1").toString()).toBe(expected.toString());
  });

  it("parses layered annotations", () => {
    const p = parser();
    const expected = new CodeNode([
      new RegularObjectNode(
        [
          new DataSlotNode("x", "=", new IntegerNode(1), ["s1"]),
          new DataSlotNode("y", "=", new IntegerNode(2), ["s1", "s2", "s4"]),
          new DataSlotNode("e", "=", new IntegerNode(5), ["s1", "s3"]),
          new DataSlotNode("d", "=", new IntegerNode(4), ["s1"]),
          new DataSlotNode("z", "=", new IntegerNode(3)),
        ],
        null,
        new StringNode("obj1"),
      ),
    ]);
    expect(
      p
        .parse("(| {} = 'obj1' {'s1' x = 1 {'s2' {'s4' y = 2}} {'s3' e = 5} d = 4} z = 3|)")
        .toString(),
    ).toBe(expected.toString());
  });

  it("parses block and object variants", () => {
    const p = parser();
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
    expect(p.parse("(| |(|x=5|))").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new DataSlotNode("x", "=", new IntegerNode(5))]),
      ]).toString(),
    );
    expect(p.parse("(| s = (|x <- 1. y| 5) |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode(
            "s",
            "=",
            new RegularObjectNode(
              [new DataSlotNode("x", "<-", new IntegerNode(1)), new DataSlotNode("y")],
              new CodeNode([new IntegerNode(5)]),
            ),
          ),
        ]),
      ]).toString(),
    );
    expect(p.parse("(| s = (|x=(| | 1)| 2) |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode(
            "s",
            "=",
            new RegularObjectNode(
              [
                new DataSlotNode(
                  "x",
                  "=",
                  new RegularObjectNode([], new CodeNode([new IntegerNode(1)])),
                ),
              ],
              new CodeNode([new IntegerNode(2)]),
            ),
          ),
        ]),
      ]).toString(),
    );
  });

  it("parses parent slot variants", () => {
    const p = parser();
    expect(p.parse("(| parent* = (| |) |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([new ParentSlotNode("parent", "=", new RegularObjectNode())]),
      ]).toString(),
    );
    expect(p.parse("(| parent* = (| parent2* = (| |) |) |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new ParentSlotNode(
            "parent",
            "=",
            new RegularObjectNode([new ParentSlotNode("parent2", "=", new RegularObjectNode())]),
          ),
        ]),
      ]).toString(),
    );
    expect(p.parse("(| parent* = (| |). parent2* = 5 |)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new ParentSlotNode("parent", "=", new RegularObjectNode()),
          new ParentSlotNode("parent2", "=", new IntegerNode(5)),
        ]),
      ]).toString(),
    );
  });

  it("parses argument slots in lists and keyword methods", () => {
    const p = parser();
    expect(p.parse("(| + = (|x. :arg| 5)|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new BinarySlotNode(
            "+",
            new RegularObjectNode(
              [new DataSlotNode("x"), new ArgumentSlotNode("arg")],
              new CodeNode([new IntegerNode(5)]),
            ),
          ),
        ]),
      ]).toString(),
    );
    expect(p.parse("(|x: x1 Y: y1 = (| | 5)|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new KeywordSlotNode(
            ["x:", "Y:"],
            new RegularObjectNode([], new CodeNode([new IntegerNode(5)])),
            ["x1", "y1"],
          ),
        ]),
      ]).toString(),
    );
  });

  it("parses float variants", () => {
    const p = parser();
    expect(p.parse("10e1").toString()).toBe(new CodeNode([new FloatNode(100)]).toString());
    expect(p.parse("1.2e+2").toString()).toBe(new CodeNode([new FloatNode(120)]).toString());
    expect(p.parse("12e-1").toString()).toBe(new CodeNode([new FloatNode(1.2)]).toString());
    expect(p.parse("12.2e-10").toString()).toBe(
      new CodeNode([new FloatNode(0.00000000122)]).toString(),
    );
  });
});
