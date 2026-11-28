import type { SelfObject } from "./core";

export type PrimitiveFn = (receiver: SelfObject, argumentList?: any[]) => any;

const primitiveDict = new Map<string, PrimitiveFn>();

export function installPrimitiveDict(dict: Map<string, PrimitiveFn>): void {
  primitiveDict.clear();
  for (const [key, value] of dict) primitiveDict.set(key, value);
}

export function getPrimitive(name: string): PrimitiveFn | undefined {
  return primitiveDict.get(name);
}

export function primitiveNames(): string[] {
  return [...primitiveDict.keys()];
}
