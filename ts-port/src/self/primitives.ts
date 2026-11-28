import { Messages, formatMessage } from "./messages";
import { SelfException, SelfParsingError } from "./errors";
import {
  SelfBoolean,
  SelfByteVector,
  SelfFloat,
  SelfInteger,
  SelfLobby,
  SelfObject,
  SelfObjectVector,
  SelfSlot,
  SelfString,
} from "./core";
import type { PrimitiveFn } from "./primitiveRegistry";
import { installPrimitiveDict } from "./primitiveRegistry";
import { createInterpreter, parse } from "./runtime";
import { readSelfFile } from "./selfFiles";
import { SelfObjectPrinter } from "./printer";
import { writeOutput } from "./output";

function firstArg(argumentList: any[] | undefined): any {
  return Array.isArray(argumentList) ? argumentList[0] : argumentList;
}

function argAt(argumentList: any[] | undefined, index: number): any {
  if (Array.isArray(argumentList)) return argumentList[index];
  return index === 0 ? argumentList : undefined;
}

function numberValue(value: any): number {
  return typeof value?.getValue === "function" ? value.getValue() : value?.value;
}

function pyMod(x: number, y: number): number {
  return ((x % y) + y) % y;
}

function pyModSigned(x: number, y: number): number {
  if ((x < 0 && y > 0) || (x > 0 && y < 0)) return pyMod(x, y) - y;
  return pyMod(x, y);
}

function pythonRound(value: number): number {
  const floor = Math.floor(value);
  const difference = value - floor;
  if (difference < 0.5) return floor;
  if (difference > 0.5) return floor + 1;
  return floor % 2 === 0 ? floor : floor + 1;
}

const SIGN_BIT = 1 << 29;
const THIRTY_ONES = (1 << 30) - 1;

function to30BitSigned(value: number): number {
  const hasSign = (value & SIGN_BIT) !== 0;
  let result = value & THIRTY_ONES;
  if (hasSign) result += ~THIRTY_ONES;
  return result;
}

function intPrimitive(
  name: string,
  operation: (x: number, y: number) => any,
  result: (value: any) => any,
): PrimitiveFn {
  return (receiver, argumentList) => {
    const argument = firstArg(argumentList);
    if (!(receiver instanceof SelfInteger) || !(argument instanceof SelfInteger)) {
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument),
      );
    }
    return result(operation(receiver.getValue(), argument.getValue()));
  };
}

function intIfFail(name: string, base: PrimitiveFn): PrimitiveFn {
  return (receiver, argumentList) => {
    const argument = argAt(argumentList, 0);
    const ifFail = argAt(argumentList, 1);
    if (!(receiver instanceof SelfInteger) || !(argument instanceof SelfInteger)) {
      if (ifFail instanceof SelfObject) {
        return ifFail.passKeywordMessage("value:With:", [
          new SelfString("badTypeError"),
          new SelfString(name),
        ]);
      }
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument),
      );
    }
    return base(receiver, argumentList);
  };
}

function floatPrimitive(
  name: string,
  operation: (x: number, y: number) => any,
  result: (value: any) => any,
): PrimitiveFn {
  return (receiver, argumentList) => {
    const argument = firstArg(argumentList);
    if (
      !(receiver instanceof SelfFloat) ||
      !(argument instanceof SelfFloat || argument instanceof SelfInteger)
    ) {
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument),
      );
    }
    return result(operation(receiver.getValue(), numberValue(argument)));
  };
}

function floatIfFail(name: string, base: PrimitiveFn): PrimitiveFn {
  return (receiver, argumentList) => {
    const argument = argAt(argumentList, 0);
    const ifFail = argAt(argumentList, 1);
    if (
      !(receiver instanceof SelfFloat) ||
      !(argument instanceof SelfFloat || argument instanceof SelfInteger)
    ) {
      if (ifFail instanceof SelfObject) {
        return ifFail.passKeywordMessage("value:With:", [
          new SelfString("badTypeError"),
          new SelfString(name),
        ]);
      }
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument),
      );
    }
    return base(receiver, argumentList);
  };
}

function floatNoArg(name: string, operation: (value: number) => number): PrimitiveFn {
  return (receiver) => {
    if (!(receiver instanceof SelfFloat))
      throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, name));
    return new SelfFloat(operation(receiver.getValue()));
  };
}

function floatNoArgIfFail(name: string, base: PrimitiveFn): PrimitiveFn {
  return (receiver, argumentList) => {
    if (!(receiver instanceof SelfFloat)) {
      return (argAt(argumentList, 0) as SelfObject).passKeywordMessage("value:With:", [
        new SelfString("badTypeError"),
        new SelfString(name),
      ]);
    }
    return base(receiver, argumentList);
  };
}

function indexable(receiver: any): any[] | undefined {
  return receiver && Array.isArray(receiver.indexable) ? receiver.indexable : undefined;
}

function cloneWithFiller(
  receiver: SelfObjectVector,
  argumentList: any[] | undefined,
): SelfObjectVector {
  const size = numberValue(argAt(argumentList, 0));
  const filler = argAt(argumentList, 1);
  const result = receiver.clone() as SelfObjectVector;
  result.indexable = receiver.indexable.slice(0, size);
  while (result.indexable.length < size) result.indexable.push(filler);
  return result;
}

function ifFailWrapper(
  method: PrimitiveFn,
  receiver: SelfObject,
  argumentList: any[] | undefined,
  index: number,
): any {
  try {
    return method(receiver, argumentList);
  } catch (error) {
    if (error instanceof SelfException) {
      return (argAt(argumentList, index) as SelfObject).passUnaryMessage("value");
    }
    throw error;
  }
}

let nextObjectHash = 1;
const objectHashes = new WeakMap<SelfObject, number>();

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash | 0;
}

function identityHash(receiver: SelfObject): number {
  if (receiver instanceof SelfInteger) return receiver.getValue() === -1 ? -2 : receiver.getValue();
  if (receiver instanceof SelfFloat) return receiver.getValue();
  if (receiver instanceof SelfString) return hashString(receiver.getValue());
  if (receiver instanceof SelfObjectVector)
    return hashString(receiver.indexable.map((item: any) => String(item)).join(","));
  let hash = objectHashes.get(receiver);
  if (hash === undefined) {
    hash = nextObjectHash++;
    objectHashes.set(receiver, hash);
  }
  return hash;
}

function runScript(receiver: SelfObject, argumentList: any[] | undefined): any {
  if (!(receiver instanceof SelfString)) {
    throw new SelfException(
      formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, "_RunScript", receiver, argumentList),
    );
  }

  const contents = readSelfFile(receiver.getValue()).trim();
  const lines = contents.split("\n");
  const interpreter = createInterpreter(SelfLobby.getLobby());
  let current = "";
  let startNewExpression = false;
  let result: any;

  for (let index = 0; index < lines.length; index++) {
    if (startNewExpression) current = lines[index];
    else {
      current += " " + lines[index];
      startNewExpression = true;
    }
    try {
      result = interpreter.interpret(parse(current));
    } catch (error) {
      if (error instanceof SelfParsingError) {
        if (index + 1 === lines.length) throw error;
        startNewExpression = false;
      } else {
        throw error;
      }
    }
  }
  return result;
}

function runScriptIfFail(receiver: SelfObject, argumentList: any[] | undefined): any {
  try {
    return runScript(receiver, (argumentList ?? []).slice(0, -1));
  } catch (error) {
    if (error instanceof SelfException && argAt(argumentList, 0) instanceof SelfObject) {
      return (argAt(argumentList, 0) as SelfObject).passUnaryMessage("value");
    }
    throw error;
  }
}

function getSlotsHelper(slotList: Map<string, SelfSlot>): SelfObjectVector {
  const names: SelfString[] = [];
  for (const name of slotList.keys()) {
    if (slotList.get(name)!.value?.code === null || slotList.get(name)!.value?.code === undefined) {
      names.push(new SelfString(name));
    }
  }
  const result = createInterpreter(SelfLobby.getLobby()).interpret(
    parse("vector clone"),
  ) as SelfObjectVector;
  result.indexable = names;
  return result;
}

function getMethodSlotsAsVector(receiver: SelfObject): SelfObjectVector {
  const methods: SelfObject[] = [];
  for (const name of receiver.slots.keys()) {
    const value = receiver.slots.get(name)!.value as SelfObject;
    if (value?.code) {
      let fullName = name;
      const argNames = [...value.argSlots.keys()];
      const codeString = value.codeString ?? "";
      const codeSplit = codeString.split("|");
      const messageParts = name.split(":");
      if (
        !(codeSplit.length > 1 && codeSplit[1].includes(":")) &&
        name[name.length - 1] !== ":" &&
        argNames.length === 1
      ) {
        fullName += " " + argNames[0];
      } else if (argNames.length > 0) {
        fullName = "";
        for (let index = 0; index < messageParts.length - 1; index++) {
          fullName += messageParts[index] + ": " + argNames[index] + " ";
        }
      }
      methods.push(
        new SelfObject({
          slots: new Map([
            ["name", new SelfSlot("name", new SelfString(fullName))],
            ["code", new SelfSlot("code", new SelfString(codeString))],
          ]),
        }),
      );
    }
  }
  const result = createInterpreter(SelfLobby.getLobby()).interpret(
    parse("vector clone"),
  ) as SelfObjectVector;
  result.indexable = methods;
  return result;
}

export const primitiveDict = new Map<string, PrimitiveFn>();

function add(name: string, fn: PrimitiveFn): void {
  primitiveDict.set(name, fn);
}

// Integer primitives --------------------------------------------------------
const intOperations: Array<[string, (x: number, y: number) => any, (value: any) => any]> = [
  ["_IntNE:", (x, y) => x !== y, (value) => SelfBoolean(value)],
  ["_IntLT:", (x, y) => x < y, (value) => SelfBoolean(value)],
  ["_IntLE:", (x, y) => x <= y, (value) => SelfBoolean(value)],
  ["_IntEQ:", (x, y) => x === y, (value) => SelfBoolean(value)],
  ["_IntGT:", (x, y) => x > y, (value) => SelfBoolean(value)],
  ["_IntGE:", (x, y) => x >= y, (value) => SelfBoolean(value)],
  ["_IntAdd:", (x, y) => x + y, (value) => new SelfInteger(value)],
  ["_IntSub:", (x, y) => x - y, (value) => new SelfInteger(value)],
  ["_IntMul:", (x, y) => x * y, (value) => new SelfInteger(value)],
  [
    "_IntDiv:",
    (x, y) => (x / y > 0 ? Math.floor(x / y) : Math.ceil(x / y)),
    (value) => new SelfInteger(value),
  ],
  ["_IntMod:", pyModSigned, (value) => new SelfInteger(value)],
  [
    "_IntArithmeticShiftLeft:",
    (x, y) => to30BitSigned(x << (y & 31)),
    (value) => new SelfInteger(value),
  ],
  ["_IntArithmeticShiftRight:", (x, y) => x >> (y & 31), (value) => new SelfInteger(value)],
  [
    "_IntLogicalShiftLeft:",
    (x, y) => to30BitSigned(x << (y & 31)),
    (value) => new SelfInteger(value),
  ],
  [
    "_IntLogicalShiftRight:",
    (x, y) => (x & THIRTY_ONES) >> (y & 31),
    (value) => new SelfInteger(value),
  ],
  ["_IntOr:", (x, y) => x | y, (value) => new SelfInteger(value)],
  ["_IntAnd:", (x, y) => x & y, (value) => new SelfInteger(value)],
  ["_IntXor:", (x, y) => x ^ y, (value) => new SelfInteger(value)],
];

for (const [name, operation, result] of intOperations) {
  const base = intPrimitive(name, operation, result);
  add(name, base);
  add(name + "IfFail:", intIfFail(name, base));
}

add("_IntAsFloat", (receiver) => {
  if (!(receiver instanceof SelfInteger))
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_IntAsFloat"));
  return new SelfFloat(receiver.getValue());
});

// Float primitives ----------------------------------------------------------
const floatOperations: Array<[string, (x: number, y: number) => any, (value: any) => any]> = [
  ["_FloatAdd:", (x, y) => x + y, (value) => new SelfFloat(value)],
  ["_FloatSub:", (x, y) => x - y, (value) => new SelfFloat(value)],
  ["_FloatMul:", (x, y) => x * y, (value) => new SelfFloat(value)],
  ["_FloatDiv:", (x, y) => x / y, (value) => new SelfFloat(value)],
  ["_FloatMod:", pyModSigned, (value) => new SelfFloat(value)],
  ["_FloatNE:", (x, y) => x !== y, (value) => SelfBoolean(value)],
  ["_FloatLT:", (x, y) => x < y, (value) => SelfBoolean(value)],
  ["_FloatLE:", (x, y) => x <= y, (value) => SelfBoolean(value)],
  ["_FloatEQ:", (x, y) => x === y, (value) => SelfBoolean(value)],
  ["_FloatGT:", (x, y) => x > y, (value) => SelfBoolean(value)],
  ["_FloatGE:", (x, y) => x >= y, (value) => SelfBoolean(value)],
];

for (const [name, operation, result] of floatOperations) {
  const base = floatPrimitive(name, operation, result);
  add(name, base);
  add(name + "IfFail:", floatIfFail(name, base));
}

const floatNoArgs: Array<[string, (value: number) => number]> = [
  ["_FloatCeil", (value) => Math.ceil(value)],
  ["_FloatFloor", (value) => Math.floor(value)],
  ["_FloatRound", (value) => pythonRound(value)],
  ["_FloatTruncate", (value) => Math.trunc(value)],
];

for (const [name, operation] of floatNoArgs) {
  const base = floatNoArg(name, (value) => operation(value));
  add(name, base);
  add(name + "IfFail:", floatNoArgIfFail(name, base));
}

add("_FloatAsInt", (receiver) => {
  if (!(receiver instanceof SelfFloat))
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_FloatAsInt"));
  return new SelfInteger(pythonRound(receiver.getValue()));
});
add("_FloatAsIntIfFail:", (receiver, argumentList) => {
  if (!(receiver instanceof SelfFloat)) {
    return (firstArg(argumentList) as SelfObject).passKeywordMessage("value:With:", [
      new SelfString("badTypeError"),
      new SelfString("_FloatAsInt"),
    ]);
  }
  return new SelfInteger(pythonRound(receiver.getValue()));
});

// Object primitives ---------------------------------------------------------
add("_AddSlots:", (receiver, argumentList) => {
  const container = firstArg(argumentList) as SelfObject;
  for (const [key, slot] of container.slots) receiver.slots.set(key, slot);
  for (const [key, slot] of container.parentSlots) receiver.parentSlots.set(key, slot);
  if (receiver.guiRepresentation) {
    createInterpreter(SelfLobby.getLobby())
      .interpret(parse("canvas"))
      .passKeywordMessage("fillOutlinerSlots:Object:", [receiver.guiRepresentation, receiver]);
  }
  return receiver;
});

add("_RemoveSlot:", (receiver, argumentList) => {
  const slotName = (firstArg(argumentList) as SelfString).getValue();
  let removed = false;
  if (receiver.slots.has(slotName)) {
    receiver.slots.delete(slotName);
    removed = true;
  } else if (receiver.parentSlots.has(slotName)) {
    receiver.parentSlots.delete(slotName);
    removed = true;
  }
  if (removed && receiver.guiRepresentation) {
    createInterpreter(SelfLobby.getLobby())
      .interpret(parse("canvas"))
      .passKeywordMessage("fillOutlinerSlots:Object:", [receiver.guiRepresentation, receiver]);
  }
  return receiver;
});

add("_Assignment:Value:", (receiver, argumentList) => {
  const name = argAt(argumentList, 0);
  if (!(name instanceof SelfString)) {
    throw new SelfException(
      formatMessage(
        Messages.INVALID_PRIMITIVE_OPERANDS,
        "_Assignment:Value:",
        receiver,
        argumentList,
      ),
    );
  }
  receiver.setSlot(name.getValue(), argAt(argumentList, 1));
  return receiver;
});

add("_Eq:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (receiver.constructor !== argument?.constructor) return SelfBoolean(false);
  if (receiver instanceof SelfInteger) {
    return SelfBoolean(receiver.getValue() === (argument as SelfInteger).getValue());
  }
  if (receiver instanceof SelfString)
    return SelfBoolean(receiver.toString() === argument.toString());
  if (receiver instanceof SelfFloat)
    return SelfBoolean(receiver.getValue() === (argument as SelfFloat).getValue());
  return SelfBoolean(receiver === argument);
});

add("_RunScript", runScript);
add("_RunScriptIfFail:", runScriptIfFail);

add("_IdentityHash", (receiver) => new SelfInteger(identityHash(receiver)));

add("_IsStringIfFalse:", (receiver, argumentList) => {
  if (receiver instanceof SelfString) return receiver;
  return (firstArg(argumentList) as SelfObject).passUnaryMessage("value");
});

add("_Clone", (receiver) => {
  if (
    receiver instanceof SelfInteger ||
    receiver instanceof SelfFloat ||
    receiver instanceof SelfString
  )
    return receiver;
  return receiver.clone();
});

add("_Define:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (receiver instanceof SelfInteger || argument instanceof SelfInteger) {
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_Define:"));
  }
  if (receiver instanceof SelfFloat || argument instanceof SelfFloat) {
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_Define:"));
  }
  receiver.copySlotsOf(argument);
  return receiver;
});

add("_GetSlot:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (!(argument instanceof SelfString)) {
    throw new SelfException(
      formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, "_GetSlot:", receiver, argumentList),
    );
  }
  const slotName = argument.getValue();
  if (receiver.slots.has(slotName)) return receiver.slots.get(slotName)!.value;
  if (receiver.parentSlots.has(slotName)) return receiver.parentSlots.get(slotName)!.value;
  const object = new SelfObject();
  object.name = slotName;
  receiver.slots.set(slotName, new SelfSlot(slotName, object));
  return object;
});

add("_CurrentTimeString", () => new SelfString(new Date().toString()));

add("_ThrowError:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (
    receiver instanceof SelfString &&
    argument?.getValue?.() === "cannot modify an immutable string"
  ) {
    throw new SelfException(Messages.IMMUTABLE_ERROR);
  }
  const message = SelfObjectPrinter.instance().get_object_string(argument);
  throw new SelfException(formatMessage(Messages.GENERIC_ERROR, message));
});

add("_Print", (receiver) => {
  writeOutput(SelfObjectPrinter.instance().get_object_string(receiver));
  return receiver;
});

add("_GetDataSlotsAsVector", (receiver) => getSlotsHelper(receiver.slots));
add("_GetParentSlotsAsVector", (receiver) => getSlotsHelper(receiver.parentSlots));
add("_GetMethodSlotsAsVector", (receiver) => getMethodSlotsAsVector(receiver));

add("_RunCodeInContext:", (receiver, argumentList) => {
  const code = (firstArg(argumentList) as SelfString).getValue();
  const activation = new SelfObject();
  activation.parentSlots.set("self", new SelfSlot("self", receiver, true));
  return parse(code).interpret(activation);
});

add("_CallMethodByProxy:Arguments:", (receiver, argumentList) => {
  const method = (argAt(argumentList, 0) as SelfString).getValue();
  const argumentsValue = argAt(argumentList, 1);
  try {
    return (receiver as any)[method](argumentsValue);
  } catch {
    throw new SelfException(formatMessage(Messages.PROXY_ERROR, method));
  }
});

add("_SetGUIRepresentation:", (receiver, argumentList) => {
  receiver.guiRepresentation = firstArg(argumentList);
  return receiver;
});

add("_GetGUIRepresentation", (receiver) => {
  if (receiver.guiRepresentation) return receiver.guiRepresentation;
  return SelfLobby.getLobby().parentSlots.get("globals")!.value.passUnaryMessage("nil");
});

add("_GetName", (receiver) => new SelfString(receiver.getName()));

// Indexable / vector primitives --------------------------------------------
add("_Clone:Filler:", (receiver, argumentList) =>
  cloneWithFiller(receiver as SelfObjectVector, argumentList),
);
add("_At:", (receiver, argumentList) => {
  const list = indexable(receiver)!;
  const index = numberValue(firstArg(argumentList));
  return list[index < 0 ? list.length + index : index];
});
add("_At:Put:", (receiver, argumentList) => {
  const list = indexable(receiver)!;
  const index = numberValue(argAt(argumentList, 0));
  list[index < 0 ? list.length + index : index] = argAt(argumentList, 1);
  return receiver;
});
add("_Size", (receiver) => {
  const list = indexable(receiver);
  if (!list) throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_Size"));
  return new SelfInteger(list.length);
});
add("_SizeIfFail:", (receiver, argumentList) => {
  const list = indexable(receiver);
  if (!list) {
    return (firstArg(argumentList) as SelfObject).passKeywordMessage("value:With:", [
      new SelfString("badTypeError"),
      new SelfString("_Size"),
    ]);
  }
  return new SelfInteger(list.length);
});
add("_CopyRangeDstPos:Src:SrcPos:Length:", (receiver, argumentList) => {
  const destinationPos = numberValue(argAt(argumentList, 0));
  const source = argAt(argumentList, 1) as SelfObjectVector;
  const sourcePos = numberValue(argAt(argumentList, 2));
  const length = numberValue(argAt(argumentList, 3));
  (receiver as SelfObjectVector).indexable.splice(
    destinationPos,
    length,
    ...source.indexable.slice(sourcePos, sourcePos + length),
  );
  return receiver;
});
add("_ByteSize", (receiver) => {
  if (!(receiver instanceof SelfByteVector))
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_ByteSize"));
  return new SelfInteger(receiver.indexable.length);
});
add("_ByteAt:", (receiver, argumentList) => {
  const index = numberValue(firstArg(argumentList));
  const bytes = (receiver as SelfByteVector).indexable;
  return bytes[index < 0 ? bytes.length + index : index];
});
add("_ByteAt:IfFail:", (receiver, argumentList) =>
  ifFailWrapper(
    (target, args) => {
      const index = numberValue(firstArg(args));
      if (!(target instanceof SelfByteVector)) {
        throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_ByteAt:"));
      }
      return target.indexable[index];
    },
    receiver,
    argumentList,
    1,
  ),
);
add("_ByteAt:Put:", (receiver, argumentList) => {
  const index = numberValue(argAt(argumentList, 0));
  const bytes = (receiver as SelfByteVector).indexable;
  bytes[index < 0 ? bytes.length + index : index] = argAt(argumentList, 1);
  return receiver;
});
add("_ByteAt:Put:IfFail:", (receiver, argumentList) =>
  ifFailWrapper(
    (target, args) => {
      const index = numberValue(argAt(args, 0));
      if (!(target instanceof SelfByteVector)) {
        throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_ByteAt:Put:"));
      }
      target.indexable[index] = argAt(args, 1);
      return target;
    },
    receiver,
    argumentList,
    2,
  ),
);
add("_CloneBytes:Filler:", (receiver, argumentList) =>
  cloneWithFiller(receiver as SelfObjectVector, argumentList),
);
add("_CloneBytes:Filler:IfFail:", (receiver, argumentList) =>
  ifFailWrapper(
    (target, args) => cloneWithFiller(target as SelfObjectVector, args),
    receiver,
    argumentList,
    2,
  ),
);
add("_ByteVectorConcatenate:Prototype:", (receiver, argumentList) => {
  const addToEnd = (firstArg(argumentList) as SelfObjectVector).indexable;
  const prototype = argAt(argumentList, 1) as SelfObjectVector;
  const result = prototype.clone() as SelfObjectVector;
  result.indexable = (receiver as SelfByteVector).indexable.concat(addToEnd);
  return result;
});
add("_ByteVectorConcatenate:Prototype:IfFail:", (receiver, argumentList) =>
  ifFailWrapper(
    (target, args) => {
      const addToEnd = (argAt(args, 0) as SelfObjectVector).indexable;
      const prototype = argAt(args, 1) as SelfObjectVector;
      const result = prototype.clone() as SelfObjectVector;
      result.indexable = (target as SelfByteVector).indexable.concat(addToEnd);
      return result;
    },
    receiver,
    argumentList,
    2,
  ),
);
add("_ByteVectorCompare:", (receiver, argumentList) => {
  const other = firstArg(argumentList) as SelfObjectVector;
  const us = (receiver as SelfByteVector).indexable.map((item: any) => numberValue(item));
  const them = other.indexable.map((item: any) => numberValue(item));
  const length = Math.min(us.length, them.length);
  for (let index = 0; index < length; index++) {
    if (us[index] > them[index]) return new SelfInteger(1);
    if (us[index] < them[index]) return new SelfInteger(-1);
  }
  if (us.length > them.length) return new SelfInteger(1);
  if (us.length < them.length) return new SelfInteger(-1);
  return new SelfInteger(0);
});
add("_ByteVectorCompare:IfFail:", (receiver, argumentList) =>
  ifFailWrapper(
    (target, args) => {
      const other = firstArg(args) as SelfObjectVector;
      const us = (target as SelfByteVector).indexable.map((item: any) => numberValue(item));
      const them = other.indexable.map((item: any) => numberValue(item));
      const length = Math.min(us.length, them.length);
      for (let index = 0; index < length; index++) {
        if (us[index] > them[index]) return new SelfInteger(1);
        if (us[index] < them[index]) return new SelfInteger(-1);
      }
      if (us.length > them.length) return new SelfInteger(1);
      if (us.length < them.length) return new SelfInteger(-1);
      return new SelfInteger(0);
    },
    receiver,
    argumentList,
    1,
  ),
);
add("_CopyByteRangeDstPos:Src:SrcPos:Length:", (receiver, argumentList) => {
  const destinationPos = numberValue(argAt(argumentList, 0));
  const source = argAt(argumentList, 1) as SelfObjectVector;
  const sourcePos = numberValue(argAt(argumentList, 2));
  const length = numberValue(argAt(argumentList, 3));
  (receiver as SelfByteVector).indexable.splice(
    destinationPos,
    length,
    ...source.indexable.slice(sourcePos, sourcePos + length),
  );
  return receiver;
});

// String primitives ---------------------------------------------------------
add("_StringCanonicalize", (receiver) => {
  if (receiver instanceof SelfString) return receiver;
  throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_StringCanonicalize"));
});
add("_StringPrint", (receiver) => {
  if (!(receiver instanceof SelfString))
    throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_StringPrint"));
  writeOutput(receiver.getValue());
  return receiver;
});

// Add generic IfFail aliases for primitives that do not have one yet.
for (const [name, fn] of Array.from(primitiveDict.entries())) {
  if (!name.endsWith("IfFail:") && !primitiveDict.has(name + "IfFail:")) {
    primitiveDict.set(name + "IfFail:", fn);
  }
}

installPrimitiveDict(primitiveDict);
