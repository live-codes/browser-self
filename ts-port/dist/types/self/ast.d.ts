import { SelfObject, SelfSlot } from "./core";
export declare abstract class Node {
    toString(): string;
    verifySyntax(): void;
    abstract interpret(context: SelfObject): any;
}
export declare class CodeNode extends Node {
    expressions: Node[];
    hasCaret: boolean;
    containedInBlock: boolean;
    constructor(expressions: Node[]);
    toString(): string;
    interpret(context: SelfObject): any;
    verifySyntax(): void;
    setHasCaret(value: boolean): void;
    setContainedInBlock(value: boolean): void;
}
export declare class ResendNode extends Node {
    receiver: string;
    constructor(receiver: string);
    toString(): string;
    interpret(_context: SelfObject): any;
}
export declare class UnaryMessageNode extends Node {
    expression: Node | null;
    message: string;
    constructor(expression: Node | null, message: string);
    toString(): string;
    interpret(context: SelfObject): any;
    verifySyntax(): void;
}
export declare class BinaryMessageNode extends Node {
    expression: Node | null;
    message: string;
    argExpression: Node;
    constructor(expression: Node | null, message: string, argExpression: Node);
    toString(): string;
    interpret(context: SelfObject): any;
    verifySyntax(): void;
}
export declare class KeywordMessageNode extends Node {
    message: string;
    expression: Node | null;
    keywordList: string[];
    valueList: Node[];
    constructor(expression: Node | null, keywordList: string[], valueList: Node[]);
    toString(): string;
    interpret(context: SelfObject): any;
    verifySyntax(): void;
}
export declare class IntegerNode extends Node {
    value: string | number;
    constructor(value: string | number);
    toString(): string;
    interpret(_context: SelfObject): any;
    verifySyntax(): void;
}
export declare class FloatNode extends Node {
    value: string | number;
    constructor(value: string | number);
    toString(): string;
    interpret(_context: SelfObject): any;
    verifySyntax(): void;
}
export declare class StringNode extends Node {
    value: string;
    constructor(value: string);
    toString(): string;
    interpret(_context: SelfObject): any;
}
export declare class AnnotatedList extends Node {
    annotation: string;
    slotList: Node[];
    constructor(annotation: StringNode, slotList: Node[]);
    interpret(): never;
    getSlots(annotations: string[]): Node[];
}
export declare class RegularObjectNode extends Node {
    objectAnnotation: string | null;
    slotList: Node[];
    code: Node | null;
    codeString: string | null;
    blockNode: boolean;
    allowableArgumentSlotCount: number;
    constructor(slotListAnnotated?: Node[] | null, code?: Node | null, objectAnnotation?: StringNode | null, codeString?: string | null, blockNode?: boolean);
    toString(): string;
    interpret(context: SelfObject): any;
    interpretBlockNode(context: SelfObject, interpretedSlotList: Map<string, SelfSlot>, interpretedArgSlotList: Map<string, SelfSlot>, interpretedParentSlotList: Map<string, SelfSlot>): SelfObject;
    setAllowableArgumentSlotCount(count: number): void;
    verifySyntax(): void;
}
export declare class BlockNode extends Node {
    slotList: Node[];
    code: Node;
    codeString: string;
    constructor(slotList?: Node[] | null, code?: Node | null, codeString?: string | null);
    toString(): string;
    interpret(context: SelfObject): any;
    verifySyntax(): void;
}
export declare class DataSlotNode extends Node {
    name: string;
    operator: string | null;
    expression: Node | null;
    annotations: string[];
    constructor(name: string, operator?: string | null, expression?: Node | null, annotations?: string[]);
    toString(): string;
    interpret(_context: SelfObject): SelfSlot;
    verifySyntax(): void;
}
export declare class ParentSlotNode extends Node {
    name: string;
    operator: string | null;
    expression: Node | null;
    annotations: string[];
    constructor(name: string, operator?: string | null, expression?: Node | null, annotations?: string[]);
    toString(): string;
    interpret(context: SelfObject): SelfSlot;
    verifySyntax(): void;
}
export declare class BinarySlotNode extends Node {
    name: string;
    expression: RegularObjectNode;
    annotations: string[];
    constructor(name: string, expression: RegularObjectNode, argName?: string, annotations?: string[]);
    toString(): string;
    interpret(context: SelfObject): SelfSlot;
    verifySyntax(): void;
}
export declare class KeywordSlotNode extends Node {
    annotations: string[];
    argList: string[];
    name: string;
    object: RegularObjectNode;
    keywordList: string[];
    constructor(keywordList: string[], object: RegularObjectNode, argList?: string[], annotations?: string[]);
    toString(): string;
    interpret(context: SelfObject): SelfSlot;
    verifySyntax(): void;
}
export declare class ArgumentSlotNode extends Node {
    annotations: string[];
    name: string;
    constructor(name: string, annotations?: string[]);
    toString(): string;
    interpret(_context: SelfObject): SelfSlot;
}
export declare function getFirstExpressionIfMethod(objectNode: Node): Node;
export declare function formatFloat(value: number): string;
