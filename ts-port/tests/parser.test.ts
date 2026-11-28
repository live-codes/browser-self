import { describe, expect, it } from "vite-plus/test";
import { Parser } from "../src/self/parser";
import {
  CodeNode,
  DataSlotNode,
  IntegerNode,
  ParentSlotNode,
  RegularObjectNode,
  ResendNode,
  UnaryMessageNode,
} from "../src/self/ast";

describe("parser smoke", () => {
  it("parses empty object", () => {
    const parser = new Parser();
    expect(parser.parse("()").toString()).toBe(new CodeNode([new RegularObjectNode()]).toString());
    expect(parser.parse("(| |)").toString()).toBe(
      new CodeNode([new RegularObjectNode()]).toString(),
    );
  });

  it("parses slots, messages and resends", () => {
    const parser = new Parser();
    expect(parser.parse("(|x = 5. y <- 6.|)").toString()).toBe(
      new CodeNode([
        new RegularObjectNode([
          new DataSlotNode("x", "=", new IntegerNode(5)),
          new DataSlotNode("y", "<-", new IntegerNode(6)),
        ]),
      ]).toString(),
    );
    expect(parser.parse("(| p* = (| a = 1 |). x = (| | resend.a) |) x").toString()).toBe(
      new CodeNode([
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
      ]).toString(),
    );
  });
});
