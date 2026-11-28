import type { SelfObject } from "./core";
export type PrimitiveFn = (receiver: SelfObject, argumentList?: any[]) => any;
export declare function installPrimitiveDict(dict: Map<string, PrimitiveFn>): void;
export declare function getPrimitive(name: string): PrimitiveFn | undefined;
export declare function primitiveNames(): string[];
