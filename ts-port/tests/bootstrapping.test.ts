import { beforeAll, describe, expect, it } from "vite-plus/test";
import {
  Interpreter,
  Parser,
  SelfBoolean,
  SelfByteVector,
  SelfFloat,
  SelfInteger,
  SelfObject,
  SelfString,
} from "../src/self";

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

describe("blocks", () => {
  it("sums numbers with loop and early return", () => {
    expectInt(
      "lobby _AddSlots: (| i <- 0. sum <-0 |). [sum: sum + i. (i _IntEQ: 10) ifTrue: [^ sum] False: [i: i + 1]] loop",
      55,
    );
  });

  it("sums with whileFalse", () => {
    expectInt(
      "_AddSlots: (| i <- 0. sum <- 0 |). [sum: sum + i. i: i + 1. i _IntEQ: 11] whileFalse: []. sum",
      55,
    );
  });

  it("loops on conditions", () => {
    expectInt("(| m = (| x <- 0 | [x _IntLT: 10] whileTrue: [x: x + 1]. x) |) m", 10);
    expectInt("(| m = (| x <- 0 | [x: x + 1] untilTrue: [x _IntGT: 9]. x) |) m", 10);
  });

  it("exits blocks", () => {
    expectInt("(| m = (| x <- 0 | [|:exit| x: x + 10. exit value. x: x + 10] exit. x) |) m", 10);
    expectInt(
      "(| m = (| x <- 0 | [|:exit| (x _IntGE: 10) ifTrue: exit. x: x + 1] loopExit. x) |) m",
      10,
    );
  });

  it("exits blocks with values", () => {
    expectInt(
      "(| m = (| x <- 0 | [|:exit| x: x + 10. exit value: x. x: x + 10] exitValue) |) m",
      10,
    );
    expectInt(
      "(| m =  (| x <- 0 | [|:exit| (x _IntGE: 10) ifTrue: [exit value: x]. x: x + 1] loopExitValue) |) m",
      10,
    );
  });
});

describe("booleans", () => {
  it("handles simple booleans", () => {
    expectBool("(true && false) not", true);
  });

  it("handles conditionals", () => {
    expectInt("(true ifTrue: [1] False: [2]) + (false ifTrue: [3] False: [5]).", 6);
    expectInt("(true ifFalse: [1] True: [2]) + (false ifFalse: [3] True: [5]).", 5);
  });
});

describe("collector", () => {
  it("converts to list", () => {
    ev("_AddSlots: (| acc <- 0. itr <- 1|)");
    ev("_AddSlots: (| test_list = (0 & 1 & 2 & 3 & 4) asList |)");
    expectInt("test_list do: [| :val | acc: acc + (val * itr). itr: itr * 10]. acc", 43210);
  });

  it("converts to vector", () => {
    ev("_AddSlots: (| test_vector = (3 & 9 & 7) asVector |)");
    expectInt("(test_vector _At: 0) + ((test_vector _At: 1)*10) + ((test_vector _At: 2)*100)", 793);
  });
});

describe("default behavior", () => {
  it("compares inequality", () => {
    expectBool("0 != 0", false);
    expectBool("0 != 1", true);
    expectBool("1 != 1.0", false);
    expectBool("[] != []", true);
  });

  it("handles nil", () => {
    expectBool("nil ifNil: true", true);
    expectInt("0 ifNil: true", 0);
    expectBool("[ nil ifNotNil: true ] value _Eq: nil", true);
    expectBool("0 ifNotNil: true", true);
    expectBool("nil ifNil: true IfNotNil: false", true);
    expectBool("0 ifNil: true IfNotNil: false", false);
    expectBool("nil ifNotNil: false IfNil: true", true);
    expectBool("nil isNil", true);
    expectBool("0 isNil", false);
    expectBool("nil isNotNil", false);
    expectBool("0 isNotNil", true);
  });

  it("evaluates value and value:With:", () => {
    expect(ev("[] value").toString()).toBe(new SelfObject().toString());
    expectInt("[|:a| a] value: 1", 1);
    expectInt("[|:a1. :a2| a1 + a2] value: 1 With: 2", 3);
    expectInt("[|:a1. :a2. :a3| a1 + a2 + a3] value: 1 With: 2 With: 3", 6);
    expectInt(
      "[|:a1. :a2. :a3. :a4. :a5. :a6| a1 + a2 + a3 + a4 + a5 + a6]value: 1 With: 2 With: 3 With: 4 With: 5 With: 6 With: 7",
      21,
    );
  });

  it("ignores extra With arguments", () => {
    expect(ev("[] value: 1").toString()).toBe(new SelfObject().toString());
    expectInt("[|:a| a] value: 1 With: 2", 1);
  });
});

describe("floats", () => {
  it("performs arithmetic", () => {
    expect(ev("-1234.43 + 12.3").toString()).toBe(new SelfFloat(-1222.13).toString());
    expect(ev("-1234.1 - 12.2").toString()).toBe(new SelfFloat(-1246.3).toString());
    expect(ev("-1234.1 - -12.1").toString()).toBe(new SelfFloat(-1222.0).toString());
    expect(ev("3.3 % 2.0").toString()).toBe(new SelfFloat(3.3 % 2.0).toString());
    expect(ev("-3.3 % -1.0").toString()).toBe(new SelfFloat(-3.3 % -1.0).toString());
    expect(ev("3.3 * 2.7").toString()).toBe(new SelfFloat(3.3 * 2.7).toString());
    expect(ev("-3.3 * 11.93").toString()).toBe(new SelfFloat(-3.3 * 11.93).toString());
    expect(ev("3.3 / 2.7").toString()).toBe(new SelfFloat(3.3 / 2.7).toString());
    expect(ev("-3.3 / 11.93").toString()).toBe(new SelfFloat(-3.3 / 11.93).toString());
  });

  it("converts and rounds", () => {
    expectInt("1.5 asInteger", 2);
    expectInt("-2.5 asInteger", -2);
    expect(ev("1.5 ceil").toString()).toBe(new SelfFloat(2.0).toString());
    expect(ev("-2.1 ceil").toString()).toBe(new SelfFloat(-2.0).toString());
    expect(ev("1.5 floor").toString()).toBe(new SelfFloat(1.0).toString());
    expect(ev("-2.1 floor").toString()).toBe(new SelfFloat(-3.0).toString());
    expect(ev("1.5 round").toString()).toBe(new SelfFloat(2.0).toString());
    expect(ev("-2.5 round").toString()).toBe(new SelfFloat(-2.0).toString());
    expect(ev("1.5 truncate").toString()).toBe(new SelfFloat(1.0).toString());
    expect(ev("-2.5 truncate").toString()).toBe(new SelfFloat(-2.0).toString());
  });

  it("compares floats", () => {
    expectBool("-1234.1 != 1234.1", true);
    expectBool("-32434.23 != -32434.23", false);
    expectBool("-1234.1 < 1234.1", true);
    expectBool("-32434.2 < -32434.2", false);
    expectBool("32434.3 < -32434.3", false);
    expectBool("-1234.1 <= 1234.1", true);
    expectBool("-32434.2 <= -32434.2", true);
    expectBool("32434.3 <= -32434.3", false);
    expectBool("-1234.1 > 1234.1", false);
    expectBool("-32434.2 > -32434.2", false);
    expectBool("32434.3 > -32434.3", true);
    expectBool("-1234.1 >= 1234.1", false);
    expectBool("-32434.2 >= -32434.2", true);
    expectBool("32434.3 >= -32434.3", true);
    expectBool("-1234.1 = 1234.1", false);
    expectBool("-32434.2 = -32434.2", true);
    expectBool("32434.3 = -32434.3", false);
  });

  it("handles absolute value and negate", () => {
    expect(ev("1.0 absoluteValue").toString()).toBe(new SelfFloat(1.0).toString());
    expect(ev("-2.0 absoluteValue").toString()).toBe(new SelfFloat(2.0).toString());
    expect(ev("1.1 negate").toString()).toBe(new SelfFloat(-1.1).toString());
    expect(ev("-2.2 negate").toString()).toBe(new SelfFloat(2.2).toString());
    expect(ev("1 asFloat").toString()).toBe(new SelfFloat(1.0).toString());
    expect(ev("-2 asFloat").toString()).toBe(new SelfFloat(-2.0).toString());
  });
});

describe("lists", () => {
  it("copies and sizes", () => {
    expectInt("list copy size", 0);
    expectBool("list copy isEmpty", true);
    expectBool("(list copy add: 1) isEmpty", false);
  });

  it("adds and accesses", () => {
    ev("_AddSlots: (| test_list = list copy|)");
    ev("(test_list addLast: 3) addFirst: 2");
    expectInt("test_list first", 2);
    expectInt("test_list last", 3);
    expectInt("test_list at: 1 IfAbsent: [-1]", 3);
  });

  it("adds all and links", () => {
    ev("_AddSlots: (| test_list = list copy|)");
    ev("((((test_list add: 0) add: 1) add: 2) add: 3) add: 4");
    expectInt("test_list first", 0);
    expectInt("test_list last", 4);
    expectInt("test_list at: 1 IfAbsent: [-1]", 1);
    expectInt("test_list firstLinkFor: 2 IfPresent: [| :link | link value] IfAbsent: [-1]", 2);
    expectInt(
      "test_list firstLinkSatisfying: [| :lonk | lonk value > 2] IfPresent: [| :link | link value] IfAbsent: [-1]",
      3,
    );
    expectInt(
      "test_list firstLinkSatisfying: [| :lonk | lonk value > 4] IfPresent: [| :link | link value] IfAbsent: [-1]",
      -1,
    );
  });

  it("iterates", () => {
    ev("_AddSlots: (| acc <- 0. itr <- 1|)");
    ev("_AddSlots: (| test_list = list copy|)");
    ev("((((test_list add: 0) add: 1) add: 2) add: 3) add: 4");
    expectInt("test_list do: [| :val | acc: acc + (val * itr). itr: itr * 10]. acc", 43210);
    expectInt(
      "acc: 0. itr: 1. test_list reverseDo: [| :val | acc: acc + (val * itr). itr: itr * 10]. acc",
      1234,
    );
    expectInt(
      "acc: 0. itr: 1. test_list with: test_list Do: [| :val1. :val2 | acc: acc + ((val1 + val2) * itr). itr: itr * 10]. acc",
      86420,
    );
    expectInt(
      "acc: 0. itr: 1. test_list with: test_list ReverseDo: [| :val1. :val2 | acc: acc + ((val1 + val2) * itr). itr: itr * 10]. acc",
      2468,
    );
    expectInt(
      "acc: 0. itr: 1. test_list doFirst: [] Middle: [| :val | acc: acc + (val * itr). itr: itr * 10] Last: [] IfEmpty: [acc: -1]. acc",
      321,
    );
    expectInt(
      "acc: 0. itr: 1. list copy doFirst: [] Middle: [| :val | acc: acc + (val * itr). itr: itr * 10] Last: [] IfEmpty: [acc: -1]. acc",
      -1,
    );
  });

  it("inserts and removes", () => {
    ev("_AddSlots: (| test_list = list copy|)");
    ev("((((test_list add: 0) add: 1) add: 2) add: 3) add: 4");
    expectInt("test_list remove: 2 IfAbsent: [^-1]. test_list at: 2 IfAbsent: [-1]", 3);
    expectInt(
      "test_list insert: 2 AfterElementSatisfying: [| :val | val == 1] IfAbsent: [^-1]. test_list at: 2 IfAbsent: [-1]",
      2,
    );
    expectInt("test_list removeFirst. test_list size", 4);
    expectInt("test_list removeLast. test_list size", 3);
    expectInt(
      "acc: 0. itr: 1. test_list reverseDo: [| :val | acc: acc + (val * itr). itr: itr * 10]. acc",
      123,
    );
  });
});

describe("sets and dictionaries", () => {
  it("adds and removes set items", () => {
    ev("_AddSlots: (|s = set copy|)");
    expectBool("s add: 2. s includes: 2", true);
    expectBool("s includes: 3", false);
    ev("s add: 2. s remove: 2");
    expectBool("s includes: 2", false);
  });

  it("iterates and intersects sets", () => {
    ev("_AddSlots: (|s = (1 & 2 & 3 & 4) asSet. x <- 0. |)");
    expectInt("s do: [|:e| x: x + e]. x", 10);
    ev("_AddSlots: (|s = (1 & 2 & 3 & 4) asSet. s2 = (3 & 4 & 5 & 6) asSet |)");
    expectInt("(s intersect: s2) size", 2);
  });

  it("handles dictionary operations", () => {
    ev("_AddSlots: (|d = dictionary copy|)");
    expectInt("d at: 2 Put: 20. d at: 2", 20);
    expectBool("d at: 3 IfAbsent: false", false);
    ev("_AddSlots: (|d = dictionary copy|)");
    ev("d at: 1 Put: 100");
    expectBool("d includesKey: 1", true);
    expectBool("d includesKey: 100", false);
    expectBool("d includes: 1", false);
    expectBool("d includes: 100", true);
    ev("_AddSlots: (|d = dictionary copy|)");
    ev("d at: 1 Put: 1. d at: 2 Put: 2");
    ev("d removeKey: 1");
    expectBool("d includesKey: 1", false);
    expectBool("d includesKey: 2", true);
    ev("_AddSlots: (|d = dictionary copy. x <- 0|)");
    ev("d at: 1 Put: 100. d at: 2 Put: 200");
    expectInt("d do: [|:v. :k| x: x + (v+k)]. x", 303);
  });
});

describe("small integers", () => {
  it("reports min and max", () => {
    expectInt("maxSmallInt", 536870911);
    expectInt("minSmallInt", -536870912);
  });

  it("does arithmetic", () => {
    expectInt("-1234 + 12", -1222);
    expectInt("-32434 + -7", -32441);
    expectInt("234234 + 324", 234558);
    expectInt("32434 + -34", 32400);
    expectInt("-1234 - 12", -1246);
    expectInt("-32434 - -7", -32427);
    expectInt("234234 - 324", 233910);
    expectInt("32434 - -34", 32468);
    expectInt("-1234 * 12", -14808);
    expectInt("-32434 * -7", 227038);
    expectInt("234234 * 324", 75891816);
    expectInt("32434 * -34", -1102756);
    expectInt("-1234 / 12", -102);
    expectInt("-32434 / -7", 4633);
    expectInt("234234 / 324", 722);
    expectInt("32434 / -34", -953);
    expectInt("-1234 % 12", -10);
    expectInt("-32434 % -7", -3);
    expectInt("234234 % 324", 306);
    expectInt("32434 % -34", 32);
    expectInt("-1234 %+ 12", 2);
    expectInt("-32434 %+ -7", 4);
    expectInt("234234 %+ 324", 306);
    expectInt("32434 %+ -34", 32);
  });

  it("shifts and bitwise combines", () => {
    expectInt("-1234 <+ 12", -5054464);
    expectInt("-32434 <+ -6", -134217728);
    expectInt("234234 <+ 1", 468468);
    expectInt("32434 <+ -34", 0);
    expectInt("-1234 +> 12", -1);
    expectInt("-32434 +> -6", -1);
    expectInt("234234 +> 1", 117117);
    expectInt("32434 +> -34", 0);
    expectInt("-1234 << 12", -5054464);
    expectInt("-32434 << -6", -134217728);
    expectInt("234234 << 1", 468468);
    expectInt("32434 << -34", 0);
    expectInt("-1234 >> 12", 262143);
    expectInt("-32434 >> -6", 15);
    expectInt("234234 >> 1", 117117);
    expectInt("32434 >> -34", 0);
    expectInt("-1234 && 12", 12);
    expectInt("-32434 && -7", -32440);
    expectInt("234234 && 324", 64);
    expectInt("32434 && -34", 32402);
    expectInt("-1234 || 12", -1234);
    expectInt("-32434 || -7", -1);
    expectInt("234234 || 324", 234494);
    expectInt("32434 || -34", -2);
    expectInt("-1234 ^^ 12", -1246);
    expectInt("-32434 ^^ -7", 32439);
    expectInt("234234 ^^ 324", 234430);
    expectInt("32434 ^^ -34", -32404);
  });

  it("compares", () => {
    expectBool("-1234 != 1234", true);
    expectBool("-32434 != -32434", false);
    expectBool("-1234 < 1234", true);
    expectBool("-1234 <= 1234", true);
    expectBool("-1234 > 1234", false);
    expectBool("-1234 >= 1234", false);
    expectBool("-1234 = 1234", false);
    expectBool("-32434 = -32434", true);
  });

  it("does higher-level numeric methods", () => {
    expectBool("2 even", true);
    expectBool("3 even", false);
    expectBool("2 odd", false);
    expectBool("3 odd", true);
    expectInt("1 factorial", 1);
    expectInt("10 factorial", 3628800);
    expectInt("1 fibonacci", 1);
    expectInt("10 fibonacci", 55);
    expectInt("1 absoluteValue", 1);
    expectInt("-2 absoluteValue", 2);
    expectInt("1 negate", -1);
    expectInt("-2 negate", 2);
    expectInt("7 square", 49);
    expectInt("-8 square", 64);
    expectInt("2 log: 1000", 9);
    expectInt("7 max: 9", 9);
    expectInt("-2 max: 0", 0);
    expectInt("7 min: 9", 7);
    expectInt("-2 min: 0", -2);
    expectInt("7 mean: 9", 8);
    expectInt("-2 mean: 2", 0);
  });

  it("iterates ranges and finds first", () => {
    ev("_AddSlots: (| x <- 0|)");
    expectInt("x: 0. 1 to: 10 ByPositive: 1 Do: [|:a. :b| x: x + a]. x", 55);
    expectInt("x: 0. 1 to: 10 ByPositive: 2 Do: [|:a. :b| x: x + a]. x", 25);
    expectInt("x: 0. -1 to: -10 ByNegative: -1 Do: [|:a. :b| x: x + a]. x", -55);
    expectInt("x: 0. -1 to: -10 ByNegative: -2 Do: [|:a. :b| x: x + a]. x", -25);
    expectInt("10 findFirst: [|:x. :i| (x * x) = 49] IfPresent: [|:x. :i| x] IfAbsent: -1", 7);
    expectInt("10 findFirst: [|:x. :i| (x * x) = 50] IfPresent: [|:x. :i| x] IfAbsent: -1", -1);
  });
});

describe("strings", () => {
  it("reports printable characters", () => {
    expect(ev("highestPrintableChar").toString()).toBe(new SelfString("~").toString());
    expect(ev("lowestPrintableChar").toString()).toBe(new SelfString(" ").toString());
  });

  it("canonicalizes and iterates bytes", () => {
    expect(ev("'test' canonicalize").toString()).toBe(new SelfString("test").toString());
    expect(ev("'test' _StringCanonicalize").toString()).toBe(new SelfString("test").toString());
    expectBool("'test' isCanonical", true);
    expectInt(
      "lobby _AddSlots: (| sum <- 0 |). 'test' bytesDo: [| :x | lobby sum: sum + x ]. lobby sum",
      448,
    );
  });

  it("compares strings", () => {
    expectBool("'this is a string' = 'this is a string'", true);
    expectBool("'test one' = 'test two'", false);
    expectBool("'abc' > 'abd'", false);
    expectBool("'abc' < 'abb'", false);
    expectBool("'abcd' > 'abc'", true);
    expectBool("'abcd' < 'abd'", true);
    expectBool("'t' isPrefixOf: 'this is a string'", true);
    expectBool("'test one' isPrefixOf: 'test two'", false);
    expectBool("'ing' isSuffixOf: 'this is a string'", true);
    expectBool("'test' isSuffixOf: 'test two'", false);
  });

  it("copies, mutates and converts", () => {
    expect(ev("'test' at: 2 IfAbsent: [-1]").toString()).toBe(new SelfString("s").toString());
    expect(ev("'test' copyMutable at: 3 Put: 'u' IfAbsent: [-1]").toString()).toBe(
      new SelfString("tesu").toString(),
    );
    expect(ev("'test' , 'ing'").toString()).toBe(new SelfString("testing").toString());
    expect(ev("'test test' capitalize").toString()).toBe(new SelfString("Test test").toString());
    expect(ev("'testing' capitalizeAll").toString()).toBe(new SelfString("TESTING").toString());
    expectBool("'Test' isCapitalized", true);
    expectBool("'test' isCapitalized", false);
    expect(ev("'TEStinG' uncapitalizeAll").toString()).toBe(new SelfString("testing").toString());
  });

  it("handles character methods", () => {
    expectInt("'t' asByte", 116);
    expect(ev("'' characterFor: 117 IfFail: []").toString()).toBe(new SelfString("u").toString());
    expectBool("'t' isLowerCase", true);
    expectBool("'t' isVowel", false);
    expect(ev("'a' succ succ").toString()).toBe(new SelfString("c").toString());
    expectInt("'test' firstByte", 116);
    expect(ev("'this is\\na test' firstLine").toString()).toBe(
      new SelfString("this is").toString(),
    );
    expect(ev("'this is\\na test' lastLine").toString()).toBe(new SelfString("a test").toString());
  });

  it("matches patterns, pads and tokenizes", () => {
    expectBool("'1234aba5678' matchesPattern: '*a?a*'", true);
    expectBool("'1234aa5678' matchesPattern: '*a?a*'", false);
    expectBool("'1234abba5678' matchesPattern: '*a?a*'", false);
    expectBool("'1234aba5678' matchesPattern: 'a?a*'", false);
    expectBool("'test' matchesPattern: 'TEST'", false);
    expectBool("'test' matchesPattern: 'TEST' IgnoreCase: true", true);
    expect(ev("'this\\nis a test' indent: 2").toString()).toBe(
      new SelfString("  this\n  is a test").toString(),
    );
    expectInt("'   testing' leadingWhiteSpace", 3);
    expect(ev("('t' padOnLeft: 2) padOnRight: 6").toString()).toBe(
      new SelfString(" t    ").toString(),
    );
    expectInt("'this is a test' asWords size", 4);
    expect(ev("'this is a test' asWords at: 1").toString()).toBe(new SelfString("is").toString());
    expectInt("('123abc456' breakOnFirstSubstring: 'abc') size", 2);
    expect(ev("('123abc456' breakOnFirstSubstring: 'abc') at: 1").toString()).toBe(
      new SelfString("bc456").toString(),
    );
    expect(ev("'test' joinUsing: ' '").toString()).toBe(new SelfString("t e s t").toString());
    expect(ev("'aaabbbaaa' replace: 'a' With: 'c'").toString()).toBe(
      new SelfString("cccbbbccc").toString(),
    );
  });

  it("handles byte vector comparison", () => {
    expectInt("'test' _ByteVectorCompare: 'testa'", -1);
    expectInt("'azz' _ByteVectorCompare: 'zaz'", -1);
    expectInt("'azz' _ByteVectorCompare: 'zza'", -1);
    expectInt("'zaz' _ByteVectorCompare: 'zza'", -1);
    expectInt("'zaz' _ByteVectorCompare: 'zaz'", 0);
    expectInt("'zaz' _ByteVectorCompare: 'azz'", 1);
  });

  it("supports mutable strings and byte vectors", () => {
    const byteVector = ev("'test' copyMutable asByteVector");
    expect(byteVector).toBeInstanceOf(SelfByteVector);
    expectInt(
      "lobby _AddSlots: (| sum <- 0 |). (mutableString copySize: 3 FillingWith: 't' asByteVector) bytesDo: [ | :x | lobby sum: lobby sum + x]. lobby sum",
      348,
    );
    expect(ev("'testeeee' copyMutable").toString()).toBe(
      ev("'test' copyMutable copySize: 8 FillingWith: 101").toString(),
    );
  });

  it("copies immutable and mutable strings", () => {
    ev("lobby _AddSlots: (| copyBase <- 'test string' |)");
    expect(ev("lobby copyBase copy").toString()).toBe(ev("lobby copyBase").toString());

    ev("lobby _AddSlots: (| copyMutableBase <- 'test' copyMutable |)");
    ev("lobby _AddSlots: (| copyOfMutable <- lobby copyMutableBase copy |)");
    const copyBase = ev("lobby copyMutableBase");
    const copyOfMutable = ev("lobby copyOfMutable");
    expect(copyOfMutable).not.toBe(copyBase);
    ev("lobby copyOfMutable at: 0 PutByte: 115 IfAbsent: [ unusedCode ]");
    expect(ev("lobby copyMutableBase").toString()).toBe(ev("'test' copyMutable").toString());
    expect(ev("lobby copyOfMutable").toString()).toBe(ev("'sest' copyMutable").toString());

    ev("lobby _AddSlots: (| baseImm <- 'test'. baseMut <- 'test' copyMutable |)");
    ev(
      "lobby _AddSlots: (| immCopy <- baseImm copySize: 8 FillingWith: 101. mutCopy <- baseMut copyMutable copySize: 8 FillingWith: 101 |)",
    );
    expect(ev("lobby immCopy").toString()).toBe(ev("'testeeee' copyMutable").toString());
    expect(ev("lobby mutCopy").toString()).toBe(ev("'testeeee' copyMutable").toString());
    ev("lobby mutCopy at: 0 PutByte: 1 IfAbsent: [ unusedCode ]");
    expect(ev("lobby mutCopy").toString()).toBe(ev("'\\x01esteeee' copyMutable").toString());
  });

  it("rejects immutable mutation", () => {
    let error: unknown;
    try {
      ev("'I am an immutable string!' at: 0 PutByte: 12 IfAbsent: [ unusedCode ]");
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain("Can not modify an immutable string.");
  });
});

describe("vectors", () => {
  it("accesses and updates", () => {
    ev("_AddSlots: (| v = vector _Clone: 4 Filler: 1 |).");
    expectInt("(v _At: 1) + (v at: 2 IfAbsent: [])", 2);
    ev("v _At: 1 Put: 7. v at: 2 Put: 9 IfAbsent: []");
    expectInt("(v _At: 1) + (v at: 2 IfAbsent: [])", 16);
  });

  it("clones and resizes", () => {
    ev("_AddSlots: (| v = vector _Clone: 4 Filler: 1 |).");
    ev("_AddSlots: (| v2 = v clone |).");
    ev("v2 at: 2 Put: 9 IfAbsent: []");
    expectInt("(v at: 2 IfAbsent: []) + (v2 at: 2 IfAbsent: [])", 10);
    ev("_AddSlots: (| v2 = v copySize: 6 FillingWith: 2 |).");
    expectInt("(v2 at: 3 IfAbsent: []) + (v2 at: 5 IfAbsent: [])", 3);
    ev("_AddSlots: (| v = vector _Clone: 4 Filler: 1 |).");
    ev("_AddSlots: (| v2 = v cloneSize: 2 |).");
    expectInt("(v size) + (v2 size)", 6);
  });

  it("copies ranges and concatenates", () => {
    ev("_AddSlots: (| v = vector _Clone: 4 Filler: 1 |). v _At: 1 Put: 2.");
    ev("_AddSlots: (| v2 = vector _Clone: 3 Filler: 7 |).");
    ev("v2 copyRangeDstPos: 1 SrcArray: v SrcPos: 1 Len: 2");
    expectInt("v2 _At: 0", 7);
    expectInt("v2 _At: 1", 2);
    expectInt("v2 _At: 2", 1);
    ev("_AddSlots: (| v = vector _Clone: 4 Filler: 1 |). v _At: 1 Put: 2.");
    ev("_AddSlots: (| v2 = vector _Clone: 3 Filler: 7 |).");
    ev("_AddSlots: (|v2 = v2 , v |).");
    expectInt("v2 _At: 0", 7);
    expectInt("v2 _At: 4", 2);
    expectInt("v2 _At: 6", 1);
  });
});
