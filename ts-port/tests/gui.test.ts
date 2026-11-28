import { beforeAll, describe, expect, it } from "vite-plus/test";
import { Interpreter, Parser, SelfBoolean, SelfFloat, SelfInteger, SelfString } from "../src/self";

let interpreter: Interpreter;
let parser: Parser;

beforeAll(() => {
  interpreter = new Interpreter();
  interpreter.initializeBootstrap();
  parser = new Parser();
}, 60000);

function ev(source: string): any {
  return interpreter.interpret(parser.parse(source));
}

function expectInt(source: string, value: number): void {
  expect(ev(source).toString()).toBe(new SelfInteger(value).toString());
}

function expectBool(source: string, value: boolean): void {
  expect(ev(source).toString()).toBe(SelfBoolean(value).toString());
}

function expectFloat(source: string, value: number): void {
  expect(ev(source).toString()).toBe(new SelfFloat(value).toString());
}

function expectString(source: string, value: string): void {
  expect(ev(source).toString()).toBe(new SelfString(value).toString());
}

describe("buttons", () => {
  it("changes text on clones only", () => {
    const original = ev("button text");
    ev("lobby _AddSlots: (| testButton = (button clone) |). lobby testButton");
    expectString(
      "lobby testButton text: 'New button testing text'. lobby testButton text",
      "New button testing text",
    );
    const originalUpdated = ev("button text");
    expect(original.toString()).toBe(originalUpdated.toString());
  });

  it("dispatches press and release", () => {
    ev("lobby _AddSlots: (|x <- 0 |).");
    const testButton = ev("lobby _AddSlots: (| testButton = (button clone) |). lobby testButton");
    ev("testButton _AddSlots: (| onPress = (| | x: x + 1) |).");
    ev("testButton _AddSlots: (| onRelease = (| | x: x + 10) |).");
    testButton.kivyWidget.dispatch("on_press");
    testButton.kivyWidget.dispatch("on_release");
    testButton.kivyWidget.dispatch("on_press");
    expectInt("x", 12);
  });

  it("has independent size after cloning", () => {
    ev("lobby _AddSlots: (| testButton = (button clone) |). lobby testButton");
    ev("testButton size: (|width = 0.5. height = 0.5|).");
    expectFloat("testButton size width.", 0.5);
    expectFloat("testButton size height.", 0.5);
    expectFloat("button size width.", 1.0);
    expectFloat("button size height.", 1.0);
  });
});

describe("containers", () => {
  it("sets orientation", () => {
    expectBool("container orientationIsVertical", true);
    ev("container setOrientationIsVertical: false");
    expectString("container orientation", "horizontal");
  });

  it("tracks gui parent on add/remove", () => {
    ev("container addWidget: button");
    expectBool("button gui_parent == container", true);
    ev("container removeWidget: button");
    expectBool("button gui_parent == nil", true);
  });
});

describe("gui objects", () => {
  it("sets and reads position", () => {
    ev("lobby _AddSlots: (| testButton = (button clone) |). lobby testButton");
    ev("testButton position: (|x = 0.5. y = 0.5|).");
    expectFloat("testButton position x.", 0.5);
    expectFloat("testButton position y.", 0.5);
    expectFloat("button position x.", 0.0);
    expectFloat("button position y.", 0.0);
  });

  it("sets and reads size", () => {
    ev("lobby _AddSlots: (| testLabel = (label clone) |). lobby testLabel");
    ev("testLabel size: (|width = 0.5. height = 0.5|).");
    expectFloat("testLabel size width.", 0.5);
    expectFloat("testLabel size height.", 0.5);
    expectFloat("label size width.", 1.0);
    expectFloat("label size height.", 1.0);
  });
});

describe("labels", () => {
  it("changes text on clones only", () => {
    const original = ev("label text");
    ev("lobby _AddSlots: (| testLabel = (label clone) |). lobby testLabel");
    expectString(
      "lobby testLabel text: 'New label testing text'. lobby testLabel text",
      "New label testing text",
    );
    expect(original.toString()).toBe(ev("label text").toString());
  });

  it("inherits position", () => {
    ev("lobby _AddSlots: (| testLabel = (label clone) |). lobby testLabel");
    ev("testLabel position: (|x = 0.5. y = 0.5|).");
    expectFloat("testLabel position x.", 0.5);
    expectFloat("testLabel position y.", 0.5);
    expectFloat("label position x.", 0.0);
    expectFloat("label position y.", 0.0);
  });
});

describe("scrollable containers", () => {
  it("tracks widgets and gui parent", () => {
    ev("scrollableContainer addWidget: button");
    expectBool("button gui_parent == scrollableContainer", true);
    expectInt("scrollableContainer widgets size", 1);
    ev("scrollableContainer removeWidget: button");
    expectBool("button gui_parent == nil", true);
    expectInt("scrollableContainer widgets size", 0);
  });
});

describe("text inputs", () => {
  it("changes text on clones only", () => {
    const original = ev("textInput text");
    ev("lobby _AddSlots: (| testTextInput = (textInput clone) |). lobby testTextInput");
    expectString(
      "lobby testTextInput text: 'New textInput testing text'. lobby testTextInput text",
      "New textInput testing text",
    );
    expect(original.toString()).toBe(ev("textInput text").toString());
  });

  it("inherits position and size", () => {
    ev("lobby _AddSlots: (| testTextInput = (textInput clone) |). lobby testTextInput");
    ev("testTextInput position: (|x = 0.5. y = 0.5|).");
    expectFloat("testTextInput position x.", 0.5);
    expectFloat("testTextInput position y.", 0.5);
    expectFloat("textInput position x.", 0.0);
    expectFloat("textInput position y.", 0.0);
    ev("testTextInput size: (|width = 0.5. height = 0.5|).");
    expectFloat("testTextInput size width.", 0.5);
    expectFloat("testTextInput size height.", 0.5);
    expectFloat("textInput size width.", 1.0);
    expectFloat("textInput size height.", 1.0);
  });
});

describe("outliner", () => {
  it("adds and removes outliners", () => {
    ev("canvas removeAllWidgets");
    ev("canvas addOutliner: 1");
    ev("canvas addOutliner: (|x = 'test'|)");
    expectInt("canvas widgets size", 2);
    ev("canvas removeWidget: (canvas widgets first)");
    expectInt("canvas widgets size", 1);
  });

  it("shows contents of a simple object", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: (|x = 1. p* = 2|)");
    expectInt("(canvas widgets first) widgets size", 3);
    expectString("(canvas widgets first) widgets first text", "a slots object");
    expectString("(canvas widgets first) widgets last widgets last text", "x");
    expectString("(canvas widgets first) widgets last widgets first text", "p*");
    ev("((canvas widgets first) widgets at: 1) widgets last onRelease");
    expectInt("canvas widgets size", 0);
  });

  it("pops out slots", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: (|x = 1. p* = 2|)");
    ev("(canvas widgets first) widgets last widgets first onRelease");
    expectInt("canvas widgets size", 2);
    expectString("canvas widgets last widgets first text", "2");
    ev("(canvas widgets first) widgets last widgets last onRelease");
    expectInt("canvas widgets size", 3);
    expectString("canvas widgets last widgets first text", "1");
  });

  it("opens and closes the evaluator", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: ()");
    ev("(canvas widgets first widgets at: 1) widgets first onRelease");
    ev("(canvas widgets first widgets at: 1) widgets first onRelease");
    expectInt("canvas widgets first widgets size", 5);
    ev("(canvas widgets first widgets last widgets last widgets last) onRelease");
    expectInt("canvas widgets first widgets size", 4);
  });

  it("evaluates Do It", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: (|x <- 1. p* = 2|)");
    expectInt("canvas widgets first widgets size", 3);
    ev("(canvas widgets first widgets at: 1) widgets first onRelease");
    expectInt("canvas widgets first widgets size", 4);
    ev("canvas widgets first widgets last widgets first text: 'x: 7'");
    ev("(canvas widgets first widgets last widgets last widgets at: 1) onRelease");
    ev("((canvas widgets first widgets at: 2) widgets at: 1) onRelease");
    expectString("canvas widgets last widgets first text", "7");
  });

  it("evaluates Get It", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: (|x <- 1. p* = 2|)");
    ev("(canvas widgets first widgets at: 1) widgets first onRelease");
    ev("canvas widgets first widgets last widgets first text: '7'");
    ev("(canvas widgets first widgets last widgets last widgets first) onRelease");
    expectString("canvas widgets last widgets first text", "7");
  });

  it("updates methods", () => {
    ev("lobby _AddSlots: (|x = (|m = (| | 2 + 2)|) |)");
    ev("canvas removeAllWidgets. canvas addOutliner: x");
    expectInt("x m", 4);
    ev("(canvas widgets first widgets last widgets first widgets at: 1) text: '| | 3 + 4'");
    ev("(canvas widgets first widgets last widgets first widgets last widgets first) onRelease");
    expectInt("x m", 7);
  });

  it("resets methods", () => {
    ev("lobby _AddSlots: (|x = (|m = (| | 2 + 2)|) |)");
    ev("canvas removeAllWidgets. canvas addOutliner: x");
    expectInt("x m", 4);
    ev("(canvas widgets first widgets last widgets first widgets at: 1) text: '| | 3 + 4'");
    ev("(canvas widgets first widgets last widgets first widgets last widgets last) onRelease");
    expectString(
      "(canvas widgets first widgets last widgets first widgets at: 1) text",
      "| | 2 + 2",
    );
    expectInt("x m", 4);
  });

  it("outlines vectors", () => {
    ev("canvas removeAllWidgets. canvas addOutliner: (1 & 2 & 3) asVector");
    expectInt("canvas widgets first widgets size", 5);
    expectString("canvas widgets first widgets last widgets last text", "<2>");
    ev("canvas widgets first widgets last widgets last onRelease");
    expectString("canvas widgets last widgets first text", "3");
  });
});
