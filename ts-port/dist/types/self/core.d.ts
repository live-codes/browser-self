export interface SelfObjectOptions {
    slots?: Map<string, SelfSlot>;
    argSlots?: Map<string, SelfSlot>;
    parentSlots?: Map<string, SelfSlot>;
    code?: any;
    annotation?: string | null;
    codeString?: string | null;
    altString?: boolean | null;
    declaredCtx?: SelfObject | null;
}
export declare class SelfSlot {
    name: string;
    value: any;
    isImmutable: boolean;
    keywordList: string[] | undefined;
    annotations: string[];
    declaredCtx: SelfObject | undefined;
    constructor(name: string, value?: any, isImmutable?: boolean, keywordList?: string[], annotations?: string[]);
    toString(): string;
    callMethod(receiver: SelfObject, args?: any[]): any;
    clone(): SelfSlot;
    asDict(visited: SelfObject[], includeValue: boolean): Record<string, any>;
}
export declare class SelfObject {
    slots: Map<string, SelfSlot>;
    argSlots: Map<string, SelfSlot>;
    parentSlots: Map<string, SelfSlot>;
    annotation: string | null;
    code: any;
    nonlocalReturn: boolean;
    nonlocalReturnContext: SelfObject | null;
    isBlockMethod: boolean;
    hasReturned: boolean;
    codeString: string | null;
    altString: boolean | null;
    guiRepresentation: any;
    name: string | null;
    declaredCtx: SelfObject | null;
    constructor(options?: SelfObjectOptions);
    toString(): string;
    passUnaryMessage(message: string): any;
    passBinaryMessage(message: string, arg: any): any;
    passKeywordMessage(message: string, argList: any[]): any;
    handlePrimitiveMethod(message: string, argList?: any[]): any;
    lookup(selector: string, visited: Set<SelfObject>): SelfSlot;
    lookupHelper(selector: string, visited: Set<SelfObject>): Set<SelfSlot>;
    parentLookup(selector: string, visited: Set<SelfObject>): Set<SelfSlot>;
    setSlot(slotName: string, value: any): void;
    setNonlocalReturn(value: boolean): void;
    undirectedResend(selector: string, argList?: any[]): any;
    directedResend(delegateeName: string, selector: string, argList?: any[]): any;
    copySlotsOf(other: SelfObject): void;
    clone(): SelfObject;
    asDict(visited: SelfObject[]): Record<string, any>;
    getName(): string;
    getNonBlockParent(): SelfObject;
}
export declare class SelfInteger extends SelfObject {
    value: number;
    constructor(value: number | string, slots?: Map<string, SelfSlot>);
    getValue(): number;
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class SelfFloat extends SelfObject {
    value: number;
    constructor(value: number | string, slots?: Map<string, SelfSlot>);
    getValue(): number;
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class SelfTrue extends SelfObject {
    private static instanceValue;
    constructor();
    static instance(): SelfTrue;
    getValue(): boolean;
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class SelfFalse extends SelfObject {
    private static instanceValue;
    constructor();
    static instance(): SelfFalse;
    getValue(): boolean;
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare function SelfBoolean(value: boolean): SelfTrue | SelfFalse;
export interface VectorOptions extends SelfObjectOptions {
    indexable?: any[];
}
export declare class SelfObjectVector extends SelfObject {
    indexable: any[];
    constructor(options?: VectorOptions);
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class SelfByteVector extends SelfObjectVector {
    constructor(value: string, slots?: Map<string, SelfSlot>);
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class SelfString extends SelfByteVector {
    constructor(value: string, slots?: Map<string, SelfSlot>, addTraits?: boolean);
    getValue(): string;
    toString(): string;
    asDict(visited: SelfObject[]): Record<string, any>;
}
export declare class HeadlessWidget {
    text: string;
    sizeHint: [number, number];
    posHint: {
        x: number;
        y: number;
    };
    pos: [number, number];
    size: [number, number];
    width: number;
    height: number;
    orientation: string;
    backgroundColor: number[];
    children: HeadlessWidget[];
    parent: HeadlessWidget | null;
    minimumHeight: number;
    minimumWidth: number;
    callbacks: Map<string, (...args: any[]) => void>;
    [key: string]: any;
    constructor(options?: Record<string, any>);
    get size_hint(): [number, number];
    set size_hint(value: [number, number]);
    get size_hint_x(): number;
    set size_hint_x(value: number);
    get size_hint_y(): number;
    set size_hint_y(value: number);
    get pos_hint(): {
        x: number;
        y: number;
    };
    set pos_hint(value: {
        x: number;
        y: number;
    });
    get background_color(): number[];
    set background_color(value: number[]);
    get minimum_height(): number;
    set minimum_height(value: number);
    get minimum_width(): number;
    set minimum_width(value: number);
    bind(callbacks: Record<string, (...args: any[]) => void>): void;
    dispatch(name: string): void;
    add_widget(widget: HeadlessWidget): void;
    remove_widget(widget: HeadlessWidget): void;
    get_parent_window(): HeadlessWidget | null;
}
export declare class SelfGUIObject extends SelfObject {
    kivyWidget: HeadlessWidget;
    constructor();
    add_widget(selfWidget: SelfGUIObject): SelfGUIObject;
    remove_widget(selfWidget: SelfGUIObject): SelfGUIObject;
    close(_argument: any): SelfGUIObject;
    set_position(posObject: SelfObject): SelfGUIObject;
    get_position(_argument: any): SelfObject;
    set_size(sizeObject: SelfObject): SelfGUIObject;
    get_size(_argument: any): SelfObject;
    set_color(argObject: SelfObject): SelfGUIObject;
}
export declare class SelfTextGUIObject extends SelfGUIObject {
    get_text(_argument: any): SelfString;
    set_text(newText: SelfString): SelfGUIObject;
}
export declare class SelfButton extends SelfTextGUIObject {
    constructor();
    on_press_callback(_event: any): void;
    on_release_callback(_event: any): void;
    clone(): SelfButton;
    toString(): string;
}
export declare class SelfLabel extends SelfTextGUIObject {
    constructor();
    clone(): SelfLabel;
    toString(): string;
}
export declare class SelfTextInput extends SelfTextGUIObject {
    constructor();
    clone(): SelfTextInput;
    toString(): string;
}
export declare class SelfContainer extends SelfGUIObject {
    constructor();
    get_orientation(_argument: any): SelfString;
    set_orientation(argString: SelfString): SelfContainer;
    set_position(posObject: SelfObject): SelfContainer;
    get_position(_argument: any): SelfObject;
    clone(): SelfContainer;
}
export declare class SelfCanvas extends SelfGUIObject {
    constructor(_kivyWidget?: any);
    toString(): string;
}
export declare class SelfScrollableContainer extends SelfGUIObject {
    verticalOrientation: boolean;
    layout: HeadlessWidget;
    constructor();
    setup_object(): void;
    add_widget(selfWidget: SelfGUIObject): SelfScrollableContainer;
    get_orientation(_argument: any): SelfString;
    set_orientation_clone(argString: SelfString): SelfScrollableContainer;
    remove_widget(selfWidget: SelfGUIObject): SelfScrollableContainer;
    clone(): SelfScrollableContainer;
}
export declare class SelfLobby extends SelfObject {
    static lobby: SelfLobby | null;
    constructor();
    toString(): string;
    static getLobby(): SelfLobby;
    asDict(visited: SelfObject[]): Record<string, any>;
}
