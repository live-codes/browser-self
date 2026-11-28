import type { SelfObject } from "./core";
export declare class SelfObjectPrinter {
    private static instanceValue;
    constructor();
    static instance(): SelfObjectPrinter;
    get_object_string(object: SelfObject): string;
    constructObjectString(objectDict: Record<string, any>, spaceDepth: number, objectDepth: number): string;
    constructSlotString(slotName: string, slotDict: Record<string, any>, spaceDepth: number, objectDepth: number): string;
    static getIfNonNone(template: string, dict: Record<string, any>, item: string, fallback?: string): string;
    getIfNonNone(template: string, dict: Record<string, any>, item: string, fallback?: string): string;
    getTerminalSize(): number;
    setColor(value: boolean): void;
}
