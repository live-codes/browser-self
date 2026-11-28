import { Messages, formatMessage } from "./messages";
import { SelfException, SelfParsingError } from "./errors";
import { SelfFloat, SelfInteger, SelfLobby, SelfObject, SelfSlot, SelfString } from "./core";

export abstract class Node {
  toString(): string {
    return this.constructor.name;
  }

  verifySyntax(): void {}
  abstract interpret(context: SelfObject): any;
}

function str(value: unknown): string {
  if (value === null || value === undefined) return "None";
  return String(value);
}

function nodeList(values: Node[]): string {
  return "[" + values.map((value) => value.toString()).join(", ") + "]";
}

function stringList(values: string[]): string {
  return "[" + values.map((value) => `'${value}'`).join(", ") + "]";
}

export class CodeNode extends Node {
  expressions: Node[];
  hasCaret = false;
  containedInBlock = false;

  constructor(expressions: Node[]) {
    super();
    this.expressions = expressions;
  }

  toString(): string {
    return `Code: (expression_list=${nodeList(this.expressions)}, has_caret=${this.hasCaret})`;
  }

  interpret(context: SelfObject): any {
    while (true) {
      let returnContext: SelfObject | null = null;
      if (this.containedInBlock) {
        returnContext = context.parentSlots.get("")!.value as SelfObject;
        while (returnContext.isBlockMethod) {
          returnContext = returnContext.parentSlots.get("")!.value as SelfObject;
        }
        if (returnContext.hasReturned) {
          throw new SelfException(Messages.ENCLOSING_METHOD_HAS_RETURNED);
        }
      }

      let continueWhile = false;
      let result: any;
      for (const expression of this.expressions) {
        if (expression instanceof UnaryMessageNode && expression.message === "_Restart") {
          if (expression.expression) expression.expression.interpret(context);
          continueWhile = true;
          break;
        }
        result = expression.interpret(context);
        if (result.nonlocalReturn) {
          if (result.nonlocalReturnContext === context) {
            result.setNonlocalReturn(false);
          }
          return result;
        }
      }

      if (result === undefined) {
        result = context;
      }
      result.nonlocalReturnContext = returnContext;

      if (continueWhile) continue;

      if (this.hasCaret && this.containedInBlock) {
        result.setNonlocalReturn(true);
        let ctx: SelfObject = context.parentSlots.get("")!.value as SelfObject;
        while (ctx.isBlockMethod) {
          ctx = ctx.parentSlots.get("")!.value as SelfObject;
        }
        result.nonlocalReturnContext = ctx;
      }

      return result;
    }
  }

  verifySyntax(): void {
    for (const expression of this.expressions) expression.verifySyntax();
  }

  setHasCaret(value: boolean): void {
    this.hasCaret = value;
  }

  setContainedInBlock(value: boolean): void {
    this.containedInBlock = value;
  }
}

export class ResendNode extends Node {
  receiver: string;

  constructor(receiver: string) {
    super();
    this.receiver = receiver;
  }

  toString(): string {
    return `ResendNode: '${this.receiver}'`;
  }

  interpret(_context: SelfObject): any {
    return undefined;
  }
}

export class UnaryMessageNode extends Node {
  expression: Node | null;
  message: string;

  constructor(expression: Node | null, message: string) {
    super();
    this.expression = expression;
    this.message = message;
  }

  toString(): string {
    return `UnaryMessage: (expression=${str(this.expression)} message='${this.message}')`;
  }

  interpret(context: SelfObject): any {
    if (this.expression) {
      if (this.expression instanceof ResendNode) {
        if (this.expression.receiver === "resend") {
          return context.undirectedResend(this.message);
        }
        return context.directedResend(this.expression.receiver, this.message);
      }
      const interpreted = this.expression.interpret(context);
      if (interpreted.nonlocalReturn) return interpreted;
      return interpreted.passUnaryMessage(this.message);
    }

    if (
      context.slots.has(this.message) ||
      context.parentSlots.has(this.message) ||
      context.argSlots.has(this.message)
    ) {
      return context.passUnaryMessage(this.message);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self")!.value.passUnaryMessage(this.message);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("")!.value;
        if (
          parent.slots.has(this.message) ||
          parent.parentSlots.has(this.message) ||
          parent.argSlots.has(this.message)
        ) {
          return parent.passUnaryMessage(this.message);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("")!.value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("")!.value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("")!.value;
            if (
              next.slots.has(this.message) ||
              next.parentSlots.has(this.message) ||
              next.argSlots.has(this.message)
            ) {
              return next.passUnaryMessage(this.message);
            }
          }
        }
        return ctx.parentSlots
          .get("")!
          .value.parentSlots.get("self")!
          .value.passUnaryMessage(this.message);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }

  verifySyntax(): void {
    if (this.expression) this.expression.verifySyntax();
  }
}

export class BinaryMessageNode extends Node {
  expression: Node | null;
  message: string;
  argExpression: Node;

  constructor(expression: Node | null, message: string, argExpression: Node) {
    super();
    this.expression = expression;
    this.message = message;
    this.argExpression = argExpression;
  }

  toString(): string {
    return `BinaryMessage: (expression=${str(this.expression)} message='${this.message}' arg_expression='${this.argExpression}')`;
  }

  interpret(context: SelfObject): any {
    const interpretedArg = this.argExpression.interpret(context);
    if (this.expression) {
      if (this.expression instanceof ResendNode) {
        if (this.expression.receiver === "resend") {
          return context.undirectedResend(this.message, [interpretedArg]);
        }
        return context.directedResend(this.expression.receiver, this.message, [interpretedArg]);
      }
      const interpreted = this.expression.interpret(context);
      if (interpreted.nonlocalReturn) return interpreted;
      if (interpretedArg.nonlocalReturn) return interpretedArg;
      return interpreted.passBinaryMessage(this.message, interpretedArg);
    }

    if (interpretedArg.nonlocalReturn) return interpretedArg;
    if (
      context.slots.has(this.message) ||
      context.parentSlots.has(this.message) ||
      context.argSlots.has(this.message)
    ) {
      return context.passBinaryMessage(this.message, interpretedArg);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self")!.value.passBinaryMessage(this.message, interpretedArg);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("")!.value;
        if (
          parent.slots.has(this.message) ||
          parent.parentSlots.has(this.message) ||
          parent.argSlots.has(this.message)
        ) {
          return parent.passBinaryMessage(this.message, interpretedArg);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("")!.value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("")!.value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("")!.value;
            if (
              next.slots.has(this.message) ||
              next.parentSlots.has(this.message) ||
              next.argSlots.has(this.message)
            ) {
              return next.passBinaryMessage(this.message, interpretedArg);
            }
          }
        }
        return ctx.parentSlots
          .get("")!
          .value.parentSlots.get("self")!
          .value.passBinaryMessage(this.message, interpretedArg);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }

  verifySyntax(): void {
    if (this.expression) this.expression.verifySyntax();
    this.argExpression.verifySyntax();
  }
}

export class KeywordMessageNode extends Node {
  message: string;
  expression: Node | null;
  keywordList: string[];
  valueList: Node[];

  constructor(expression: Node | null, keywordList: string[], valueList: Node[]) {
    super();
    this.message = keywordList.join("");
    this.expression = expression;
    this.keywordList = keywordList;
    this.valueList = valueList;
  }

  toString(): string {
    return `KeywordMessage: (expression=${str(this.expression)} keyword_list=${stringList(this.keywordList)} value_list=${nodeList(this.valueList)})`;
  }

  interpret(context: SelfObject): any {
    let interpreted: any;
    if (this.expression && !(this.expression instanceof ResendNode)) {
      interpreted = this.expression.interpret(context);
      if (interpreted.nonlocalReturn) return interpreted;
    }

    const argList: any[] = [];
    for (let i = 0; i < this.keywordList.length; i++) {
      const value = this.valueList[i].interpret(context);
      if (value.nonlocalReturn) return value;
      argList.push(value);
    }

    if (this.expression) {
      if (this.expression instanceof ResendNode) {
        if (this.expression.receiver === "resend") {
          return context.undirectedResend(this.message, argList);
        }
        return context.directedResend(this.expression.receiver, this.message, argList);
      }
      return interpreted.passKeywordMessage(this.message, argList);
    }

    if (
      context.slots.has(this.message) ||
      context.parentSlots.has(this.message) ||
      context.argSlots.has(this.message)
    ) {
      return context.passKeywordMessage(this.message, argList);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self")!.value.passKeywordMessage(this.message, argList);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("")!.value;
        if (
          parent.slots.has(this.message) ||
          parent.parentSlots.has(this.message) ||
          parent.argSlots.has(this.message)
        ) {
          return parent.passKeywordMessage(this.message, argList);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("")!.value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("")!.value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("")!.value;
            if (
              next.slots.has(this.message) ||
              next.parentSlots.has(this.message) ||
              next.argSlots.has(this.message)
            ) {
              return next.passKeywordMessage(this.message, argList);
            }
          }
        }
        return ctx.parentSlots
          .get("")!
          .value.parentSlots.get("self")!
          .value.passKeywordMessage(this.message, argList);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }

  verifySyntax(): void {
    if (this.expression) this.expression.verifySyntax();
    for (const value of this.valueList) value.verifySyntax();
  }
}

export class IntegerNode extends Node {
  value: string | number;

  constructor(value: string | number) {
    super();
    this.value = value;
  }

  toString(): string {
    return `Integer: ('${String(this.value)}')`;
  }

  interpret(_context: SelfObject): any {
    return new SelfInteger(this.value as number);
  }

  verifySyntax(): void {
    const raw = String(this.value);
    const separator = raw.search(/[rR]/);
    if (separator < 0) {
      this.value = Number.parseInt(raw, 10);
      return;
    }
    const baseText = raw.slice(0, separator);
    const digits = raw.slice(separator + 1);
    const base = Math.abs(Number.parseInt(baseText, 10));
    if (base < 2 || base > 36) throw new SelfParsingError(Messages.INVALID_BASE);
    if (base <= 10) {
      for (const digit of digits) {
        if (digit.charCodeAt(0) >= "0".charCodeAt(0) + base) {
          throw new SelfParsingError(formatMessage(Messages.INVALID_DIGIT, digit, base));
        }
      }
    } else {
      for (const digit of digits) {
        const code = digit.charCodeAt(0);
        const valid =
          code < "0".charCodeAt(0) + 10 ||
          (code >= "A".charCodeAt(0) && code < "A".charCodeAt(0) + base - 10) ||
          (code >= "a".charCodeAt(0) && code < "a".charCodeAt(0) + base - 10);
        if (!valid) throw new SelfParsingError(formatMessage(Messages.INVALID_DIGIT, digit, base));
      }
    }
    const signed = baseText.startsWith("-") ? "-" + digits : digits;
    this.value = Number.parseInt(signed, base);
  }
}

export class FloatNode extends Node {
  value: string | number;

  constructor(value: string | number) {
    super();
    this.value = value;
  }

  toString(): string {
    return `Real: ('${formatFloat(Number(this.value))}')`;
  }

  interpret(_context: SelfObject): any {
    return new SelfFloat(this.value as number);
  }

  verifySyntax(): void {
    this.value = Number(this.value);
  }
}

export class StringNode extends Node {
  value: string;

  constructor(value: string) {
    super();
    this.value = value;
  }

  toString(): string {
    return `String: ('${this.value}')`;
  }

  interpret(_context: SelfObject): any {
    return new SelfString(this.value);
  }
}

export class AnnotatedList extends Node {
  annotation: string;
  slotList: Node[];

  constructor(annotation: StringNode, slotList: Node[]) {
    super();
    this.annotation = annotation.value;
    this.slotList = slotList;
  }

  interpret(): never {
    throw new Error("AnnotatedList is flattened before interpretation");
  }

  getSlots(annotations: string[]): Node[] {
    annotations.push(this.annotation);
    const slots: Node[] = [];
    for (const slot of this.slotList) {
      if (slot instanceof AnnotatedList) {
        slots.push(...slot.getSlots([...annotations]));
      } else {
        (slot as any).annotations = [...annotations];
        slots.push(slot);
      }
    }
    return slots;
  }
}

export class RegularObjectNode extends Node {
  objectAnnotation: string | null;
  slotList: Node[];
  code: Node | null;
  codeString: string | null;
  blockNode: boolean;
  allowableArgumentSlotCount = 0;

  constructor(
    slotListAnnotated: Node[] | null = null,
    code: Node | null = null,
    objectAnnotation: StringNode | null = null,
    codeString: string | null = null,
    blockNode = false,
  ) {
    super();
    const slotList: Node[] = [];
    if (slotListAnnotated) {
      for (const slot of slotListAnnotated) {
        if (slot instanceof AnnotatedList) {
          slotList.push(...slot.getSlots([]));
        } else {
          slotList.push(slot);
        }
      }
    }
    this.objectAnnotation = objectAnnotation ? objectAnnotation.value : null;
    this.slotList = slotList;
    this.code = code;
    this.codeString = codeString;
    this.blockNode = blockNode;
  }

  toString(): string {
    return `RegularObject: (annotation='${this.objectAnnotation}' slot-list=${nodeList(this.slotList)} code={${this.code ? this.code.toString() : "None"}})`;
  }

  interpret(context: SelfObject): any {
    const interpretedSlotList = new Map<string, SelfSlot>();
    const interpretedArgSlotList = new Map<string, SelfSlot>();
    const interpretedParentSlotList = new Map<string, SelfSlot>();

    for (const slot of this.slotList) {
      const interpretedSlot = slot.interpret(context);
      const slotNode = slot as any;
      if (slot instanceof ArgumentSlotNode) {
        interpretedArgSlotList.set(slotNode.name, interpretedSlot);
      } else if (slot instanceof ParentSlotNode) {
        interpretedParentSlotList.set(slotNode.name, interpretedSlot);
      } else {
        interpretedSlotList.set(slotNode.name, interpretedSlot);
      }

      if (slot instanceof ParentSlotNode || slot instanceof DataSlotNode) {
        if (
          slotNode.operator === "<-" ||
          slotNode.operator === null ||
          slotNode.operator === undefined
        ) {
          const slotName = `${slotNode.name}:`;
          const argSlotName = "arg";
          const argSlots = new Map<string, SelfSlot>();
          argSlots.set(argSlotName, new SelfSlot(argSlotName));
          const code = new KeywordMessageNode(
            null,
            ["_Assignment:", "Value:"],
            [new StringNode(slotNode.name), new UnaryMessageNode(null, argSlotName)],
          );
          const codeString = `| | _Assignment: '${slotNode.name}' Value: ${argSlotName}`;
          interpretedSlotList.set(
            slotName,
            new SelfSlot(slotName, new SelfObject({ argSlots, code, codeString }), false, [
              slotName,
            ]),
          );
        }
      }
    }

    if (this.blockNode) {
      return this.interpretBlockNode(
        context,
        interpretedSlotList,
        interpretedArgSlotList,
        interpretedParentSlotList,
      );
    }

    return new SelfObject({
      slots: interpretedSlotList,
      argSlots: interpretedArgSlotList,
      parentSlots: interpretedParentSlotList,
      code: this.code,
      annotation: this.objectAnnotation,
      codeString: this.codeString,
    });
  }

  interpretBlockNode(
    context: SelfObject,
    interpretedSlotList: Map<string, SelfSlot>,
    interpretedArgSlotList: Map<string, SelfSlot>,
    interpretedParentSlotList: Map<string, SelfSlot>,
  ): SelfObject {
    const parentSlots = new Map<string, SelfSlot>();
    const slots = new Map<string, SelfSlot>();
    slots.set("l ", new SelfSlot("l ", context.declaredCtx, true));
    interpretedParentSlotList.set("", new SelfSlot("", context, true));

    try {
      const traitsBlock = SelfLobby.getLobby().slots.get("traits")!.value.passUnaryMessage("block");
      parentSlots.set("parent", new SelfSlot("parent", traitsBlock));
    } catch {
      // no traits block yet
    }

    if (interpretedArgSlotList.size === 0) {
      const blockMethod = new SelfObject({
        slots: interpretedSlotList,
        argSlots: interpretedArgSlotList,
        parentSlots: interpretedParentSlotList,
        code: this.code,
        codeString: this.codeString,
      });
      blockMethod.isBlockMethod = true;
      slots.set("value", new SelfSlot("value", blockMethod, true));
    } else {
      const methodName = "value:" + "With:".repeat(interpretedArgSlotList.size - 1);
      const blockMethod = new SelfObject({
        slots: interpretedSlotList,
        argSlots: interpretedArgSlotList,
        parentSlots: interpretedParentSlotList,
        code: this.code,
        codeString: this.codeString,
      });
      blockMethod.isBlockMethod = true;
      slots.set(
        methodName,
        new SelfSlot(methodName, blockMethod, true, [
          "value:",
          ...Array(interpretedArgSlotList.size - 1).fill("With:"),
        ]),
      );
    }

    return new SelfObject({ slots, parentSlots });
  }

  setAllowableArgumentSlotCount(count: number): void {
    this.allowableArgumentSlotCount = count;
  }

  verifySyntax(): void {
    if (this.code) this.code.verifySyntax();
    for (const slot of this.slotList) slot.verifySyntax();
    const argumentSlotCount = this.slotList.filter(
      (slot) => slot instanceof ArgumentSlotNode,
    ).length;
    if (argumentSlotCount !== this.allowableArgumentSlotCount) {
      throw new SelfParsingError(Messages.INVALID_NUMBER_ARG_SLOTS);
    }
    if (argumentSlotCount !== 0 && this.code === null) {
      throw new SelfParsingError(Messages.EMPTY_OBJECT_WITH_ARG);
    }
  }
}

export class BlockNode extends Node {
  slotList: Node[];
  code: Node;
  codeString: string;

  constructor(
    slotList: Node[] | null = null,
    code: Node | null = null,
    codeString: string | null = null,
  ) {
    super();
    this.slotList = slotList ?? [];
    this.code = code ?? new CodeNode([new RegularObjectNode()]);
    this.codeString = `[${codeString ?? ""}]`;
    if (code instanceof CodeNode) code.setContainedInBlock(true);
  }

  toString(): string {
    return `BlockObject: (slot-list=${nodeList(this.slotList)} code={${this.code.toString()}})`;
  }

  interpret(context: SelfObject): any {
    return new RegularObjectNode(this.slotList, this.code, null, this.codeString, true).interpret(
      context,
    );
  }

  verifySyntax(): void {
    for (const slot of this.slotList) slot.verifySyntax();
    this.code.verifySyntax();
  }
}

export class DataSlotNode extends Node {
  name: string;
  operator: string | null;
  expression: Node | null;
  annotations: string[];

  constructor(
    name: string,
    operator: string | null = null,
    expression: Node | null = null,
    annotations: string[] = [],
  ) {
    super();
    this.name = name;
    this.operator = operator;
    this.expression = expression;
    this.annotations = [...annotations];
  }

  toString(): string {
    return `DataSlot: (name='${this.name}' operator='${str(this.operator)}' expression='${str(this.expression)}' annotation='${this.annotations.join("-")}')`;
  }

  interpret(_context: SelfObject): SelfSlot {
    if (!this.expression) {
      let nil: any = undefined;
      try {
        const lobby = SelfLobby.getLobby();
        const globals = lobby.parentSlots.get("globals")!.value;
        nil = globals.passUnaryMessage("nil");
      } catch {
        // ignore
      }
      return new SelfSlot(this.name, nil, false, undefined, this.annotations);
    }
    return new SelfSlot(
      this.name,
      this.expression.interpret(_context),
      this.operator === "=",
      undefined,
      this.annotations,
    );
  }

  verifySyntax(): void {
    if (this.expression) this.expression.verifySyntax();
  }
}

export class ParentSlotNode extends Node {
  name: string;
  operator: string | null;
  expression: Node | null;
  annotations: string[];

  constructor(
    name: string,
    operator: string | null = null,
    expression: Node | null = null,
    annotations: string[] = [],
  ) {
    super();
    this.name = name;
    this.operator = operator;
    this.expression = expression;
    this.annotations = [...annotations];
  }

  toString(): string {
    return `ParentSlot: (name='${this.name}' operator='${str(this.operator)}' expression='${str(this.expression)}' annotation='${this.annotations.join("-")}')`;
  }

  interpret(context: SelfObject): SelfSlot {
    if (!this.expression) return new SelfSlot(this.name);
    return new SelfSlot(
      this.name,
      this.expression.interpret(context),
      this.operator === "=",
      undefined,
      this.annotations,
    );
  }

  verifySyntax(): void {
    if (this.expression) this.expression.verifySyntax();
  }
}

export class BinarySlotNode extends Node {
  name: string;
  expression: RegularObjectNode;
  annotations: string[];

  constructor(
    name: string,
    expression: RegularObjectNode,
    argName?: string,
    annotations: string[] = [],
  ) {
    super();
    this.name = name;
    this.annotations = [...annotations];
    if (argName) expression.slotList.push(new ArgumentSlotNode(argName));
    this.expression = expression;
  }

  toString(): string {
    return `BinarySlot: (name='${this.name}' expression='${this.expression}' annotation='${this.annotations.join("-")}')`;
  }

  interpret(context: SelfObject): SelfSlot {
    return new SelfSlot(
      this.name,
      this.expression.interpret(context),
      true,
      undefined,
      this.annotations,
    );
  }

  verifySyntax(): void {
    this.expression.setAllowableArgumentSlotCount(1);
    this.expression.verifySyntax();
  }
}

export class KeywordSlotNode extends Node {
  annotations: string[];
  argList: string[];
  name: string;
  object: RegularObjectNode;
  keywordList: string[];

  constructor(
    keywordList: string[],
    object: RegularObjectNode,
    argList: string[] = [],
    annotations: string[] = [],
  ) {
    super();
    this.annotations = [...annotations];
    this.argList = [...argList];
    this.name = keywordList.join("");
    object.slotList.push(...argList.map((arg) => new ArgumentSlotNode(arg)));
    this.object = object;
    this.keywordList = [...keywordList];
  }

  toString(): string {
    return `KeywordSlot: (keyword_list=${stringList(this.keywordList)} object=${this.object} annotation='${this.annotations.join("-")}')`;
  }

  interpret(context: SelfObject): SelfSlot {
    return new SelfSlot(
      this.name,
      this.object.interpret(context),
      true,
      this.keywordList,
      this.annotations,
    );
  }

  verifySyntax(): void {
    const seen = new Set<string>();
    for (const arg of this.argList) {
      if (seen.has(arg))
        throw new SelfParsingError(formatMessage(Messages.SLOT_ALREADY_DEFINED, arg));
      seen.add(arg);
    }
    this.object.setAllowableArgumentSlotCount(this.keywordList.length);
    this.object.verifySyntax();
  }
}

export class ArgumentSlotNode extends Node {
  annotations: string[];
  name: string;

  constructor(name: string, annotations: string[] = []) {
    super();
    this.annotations = [...annotations];
    this.name = name;
  }

  toString(): string {
    return `ArgumentSlot: (name='${this.name}' annotation='${this.annotations.join("-")}')`;
  }

  interpret(_context: SelfObject): SelfSlot {
    return new SelfSlot(this.name, undefined, false, undefined, this.annotations);
  }
}

export function getFirstExpressionIfMethod(objectNode: Node): Node {
  if (
    objectNode instanceof RegularObjectNode &&
    objectNode.code &&
    objectNode.code instanceof CodeNode
  ) {
    const expressions = objectNode.code.expressions;
    if (expressions.length !== 1) {
      throw new SelfParsingError(Messages.MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION);
    }
    return expressions[0];
  }
  return objectNode;
}

export function formatFloat(value: number): string {
  if (value === Infinity) return "inf";
  if (value === -Infinity) return "-inf";
  if (Number.isNaN(value)) return "nan";
  if (Number.isInteger(value)) return value.toFixed(1);
  return String(value);
}
