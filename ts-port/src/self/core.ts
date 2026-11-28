import { CONFIG } from "./config";
import { Messages, formatMessage } from "./messages";
import { SelfException } from "./errors";
import { getPrimitive } from "./primitiveRegistry";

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

function boolString(value: boolean): string {
  return value ? "True" : "False";
}

function keywordListString(value: string[] | undefined | null): string {
  if (value === undefined || value === null) return "None";
  return "[" + value.map((entry) => `'${entry}'`).join(", ") + "]";
}

export class SelfSlot {
  name: string;
  value: any;
  isImmutable: boolean;
  keywordList: string[] | undefined;
  annotations: string[];
  declaredCtx: SelfObject | undefined;

  constructor(
    name: string,
    value?: any,
    isImmutable = false,
    keywordList?: string[],
    annotations: string[] = [],
  ) {
    this.name = name;
    this.value = value;
    this.isImmutable = isImmutable;
    this.keywordList = keywordList;
    this.annotations = [...annotations];
    this.declaredCtx = undefined;
  }

  toString(): string {
    return `SelfSlot:{name='${this.name}', value={${this.value === undefined ? "None" : this.value}}, is_immutable='${boolString(this.isImmutable)}', keyword_list='${keywordListString(this.keywordList)}', annotations='${this.annotations.join("-")}'}`;
  }

  callMethod(receiver: SelfObject, args: any[] = []): any {
    if (this.value && this.value.code) {
      const clone = this.value.clone();
      if (!clone.isBlockMethod) {
        clone.parentSlots.set("self", new SelfSlot("self", receiver, true));
      }
      let index = 0;
      for (const key of clone.argSlots.keys()) {
        clone.slots.set(key, new SelfSlot(key, args[index]));
        index += 1;
      }
      clone.declaredCtx = this.declaredCtx;
      clone.code = null;
      const result = this.value.code.interpret(clone);
      clone.hasReturned = true;
      return result;
    }
    return this.value;
  }

  clone(): SelfSlot {
    const clone = Object.create(Object.getPrototypeOf(this)) as SelfSlot;
    Object.assign(clone, this);
    clone.annotations = [...this.annotations];
    return clone;
  }

  asDict(visited: SelfObject[], includeValue: boolean): Record<string, any> {
    return {
      type: this.constructor.name,
      name: this.name,
      annotations: this.annotations,
      value: this.value && includeValue ? this.value.asDict(visited) : null,
      is_immutable: this.isImmutable,
    };
  }
}

export class SelfObject {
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

  constructor(options: SelfObjectOptions = {}) {
    this.slots = options.slots ?? new Map();
    this.argSlots = options.argSlots ?? new Map();
    this.parentSlots = options.parentSlots ?? new Map();
    this.annotation = options.annotation ?? null;
    this.code = options.code ?? null;
    this.nonlocalReturn = false;
    this.nonlocalReturnContext = null;
    this.isBlockMethod = false;
    this.hasReturned = false;
    this.codeString = options.codeString ?? null;
    this.altString = options.altString ?? null;
    this.guiRepresentation = null;
    this.name = null;
    this.declaredCtx = options.declaredCtx ?? null;
  }

  toString(): string {
    let output = `SelfObject:{ '${this.annotation}' Slots = [`;
    for (const key of this.slots.keys()) output += `${this.slots.get(key)},`;
    output += "], Argument Slots = [";
    for (const key of this.argSlots.keys()) output += `${this.argSlots.get(key)},`;
    output += "], Parent Slots = [";
    for (const key of this.parentSlots.keys()) output += `${this.parentSlots.get(key)},`;
    output += `], code={${this.code === null ? "None" : this.code}}`;
    output += `, nonlocal_return=${boolString(this.nonlocalReturn)}`;
    return output + "}";
  }

  passUnaryMessage(message: string): any {
    if (message[0] === "_") return this.handlePrimitiveMethod(message);
    return this.lookup(message, new Set()).callMethod(this);
  }

  passBinaryMessage(message: string, arg: any): any {
    return this.lookup(message, new Set()).callMethod(this, [arg]);
  }

  passKeywordMessage(message: string, argList: any[]): any {
    if (message[0] === "_") return this.handlePrimitiveMethod(message, argList);
    return this.lookup(message, new Set()).callMethod(this, argList);
  }

  handlePrimitiveMethod(message: string, argList?: any[]): any {
    const primitive = getPrimitive(message);
    if (!primitive) throw new SelfException(formatMessage(Messages.PRIMITIVE_NOT_DEFINED, message));
    return primitive(this, argList);
  }

  lookup(selector: string, visited: Set<SelfObject>): SelfSlot {
    const matches = this.lookupHelper(selector, visited);
    if (matches.size === 1) return matches.values().next().value as SelfSlot;
    if (matches.size === 0)
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, selector));
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_MULTIPLE_SLOTS, selector));
  }

  lookupHelper(selector: string, visited: Set<SelfObject>): Set<SelfSlot> {
    if (visited.has(this)) return new Set();
    const lexicalSlot = this.slots.get("l ");
    const declaredCtx = (lexicalSlot ? lexicalSlot.value : this) as SelfObject;

    if (this.slots.has(selector)) {
      const slot = this.slots.get(selector)!;
      slot.declaredCtx = declaredCtx;
      return new Set([slot]);
    }
    if (this.parentSlots.has(selector)) {
      const slot = this.parentSlots.get(selector)!;
      slot.declaredCtx = declaredCtx;
      return new Set([slot]);
    }
    return this.parentLookup(selector, visited);
  }

  parentLookup(selector: string, visited: Set<SelfObject>): Set<SelfSlot> {
    let matches = new Set<SelfSlot>();
    for (const name of this.parentSlots.keys()) {
      const nextVisited = new Set(visited);
      nextVisited.add(this);
      matches = unionSlots(
        matches,
        (this.parentSlots.get(name)!.value as SelfObject).lookupHelper(selector, nextVisited),
      );
    }
    return matches;
  }

  setSlot(slotName: string, value: any): void {
    const matchingSlot = this.lookup(slotName, new Set());
    if (matchingSlot.isImmutable) {
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, slotName + ":"));
    }
    matchingSlot.value = value;
  }

  setNonlocalReturn(value: boolean): void {
    this.nonlocalReturn = value;
  }

  undirectedResend(selector: string, argList?: any[]): any {
    const runCtx = this.getNonBlockParent();
    const matches = this.declaredCtx!.parentLookup(selector, new Set());
    if (matches.size === 0)
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, selector));
    if (matches.size === 1)
      return (matches.values().next().value as SelfSlot).callMethod(runCtx, argList);
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_MULTIPLE_SLOTS, selector));
  }

  directedResend(delegateeName: string, selector: string, argList?: any[]): any {
    const runCtx = this.getNonBlockParent();
    const ctx = this.declaredCtx!;
    if (!ctx.slots.has(delegateeName) && !ctx.parentSlots.has(delegateeName)) {
      throw new SelfException(formatMessage(Messages.NO_DELEGATEE_SLOT, delegateeName));
    }
    const matchingSlot = ctx.slots.has(delegateeName)
      ? (ctx.slots.get(delegateeName)!.value as SelfObject).lookup(selector, new Set())
      : (ctx.parentSlots.get(delegateeName)!.value as SelfObject).lookup(selector, new Set());
    return matchingSlot.callMethod(runCtx, argList);
  }

  copySlotsOf(other: SelfObject): void {
    this.slots = other.slots;
    this.argSlots = other.argSlots;
    this.parentSlots = other.parentSlots;
  }

  clone(): SelfObject {
    const clone = Object.create(Object.getPrototypeOf(this)) as SelfObject;
    Object.assign(clone, this);
    clone.slots = new Map([...this.slots].map(([key, value]) => [key, value.clone()]));
    clone.argSlots = new Map([...this.argSlots].map(([key, value]) => [key, value.clone()]));
    clone.parentSlots = new Map([...this.parentSlots].map(([key, value]) => [key, value.clone()]));
    clone.guiRepresentation = null;
    return clone;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const isUnvisited = !visited.includes(this);
    visited.push(this);
    let count = 0;
    const lengthCheck = () => {
      count += 1;
      return count - 1 < CONFIG.MAX_LIST_LENGTH + 2;
    };

    const parentSlots: Record<string, any> = {};
    for (const key of this.parentSlots.keys()) {
      if (lengthCheck())
        parentSlots[key + "*"] = this.parentSlots.get(key)!.asDict(visited, isUnvisited);
    }
    const argSlots: Record<string, any> = {};
    for (const key of this.argSlots.keys()) {
      if (lengthCheck()) argSlots[":" + key] = this.argSlots.get(key)!.asDict(visited, isUnvisited);
    }
    const slots: Record<string, any> = {};
    for (const key of this.slots.keys()) {
      if (!this.argSlots.has(key) && lengthCheck())
        slots[key] = this.slots.get(key)!.asDict(visited, isUnvisited);
    }
    const allSlots = { ...parentSlots, ...argSlots, ...slots };
    if ("*" in allSlots) {
      allSlots["(parent)*"] = allSlots["*"];
      delete allSlots["*"];
    }
    if ("l " in allSlots) {
      allSlots["(lexicalParent)"] = allSlots["l "];
      delete allSlots["l "];
    }

    const result: Record<string, any> = {
      type: this.constructor.name,
      annotation: this.annotation,
      slots: allSlots,
      code_string: this.codeString,
      code: this.code,
      alt_string: false,
    };
    if (this.altString) result.alt_string = true;
    return result;
  }

  getName(): string {
    return this.name ?? "a slots object";
  }

  getNonBlockParent(): SelfObject {
    if (this.parentSlots.has("self")) return this.parentSlots.get("self")!.value as SelfObject;
    if (this.parentSlots.has(""))
      return (this.parentSlots.get("")!.value as SelfObject).getNonBlockParent();
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, "self"));
  }
}

function unionSlots(a: Set<SelfSlot>, b: Set<SelfSlot>): Set<SelfSlot> {
  const result = new Set(a);
  for (const item of b) result.add(item);
  return result;
}

// ---------------------------------------------------------------------------
// Primitive objects
// ---------------------------------------------------------------------------

export class SelfInteger extends SelfObject {
  value: number;

  constructor(value: number | string, slots?: Map<string, SelfSlot>) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.value = typeof value === "number" ? value : Number(value);
    this.name = String(this.getValue());
    try {
      const traits = SelfLobby.getLobby().slots.get("traits")!.value.passUnaryMessage("smallInt");
      this.parentSlots.set("parent", new SelfSlot("parent", traits));
    } catch {
      // No smallInt traits object available yet.
    }
  }

  getValue(): number {
    return this.value;
  }

  toString(): string {
    return `SelfInteger: (value='${this.value}')`;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.annotation = this.value;
    result.alt_string = true;
    return result;
  }
}

export class SelfFloat extends SelfObject {
  value: number;

  constructor(value: number | string, slots?: Map<string, SelfSlot>) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.value = typeof value === "number" ? value : Number(value);
    this.name = String(this.getValue());
    try {
      const traits = SelfLobby.getLobby().slots.get("traits")!.value.passUnaryMessage("float");
      this.parentSlots.set("parent", new SelfSlot("parent", traits));
    } catch {
      // No float traits object available yet.
    }
  }

  getValue(): number {
    return this.value;
  }

  toString(): string {
    return `SelfFloat: (value='${this.value}')`;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.annotation = this.value;
    result.alt_string = true;
    return result;
  }
}

export class SelfTrue extends SelfObject {
  private static instanceValue: SelfTrue | null = null;

  constructor() {
    super();
    this.name = "true";
    SelfTrue.instanceValue = this;
  }

  static instance(): SelfTrue {
    if (!SelfTrue.instanceValue) new SelfTrue();
    return SelfTrue.instanceValue!;
  }

  getValue(): boolean {
    return true;
  }

  toString(): string {
    return "true";
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
}

export class SelfFalse extends SelfObject {
  private static instanceValue: SelfFalse | null = null;

  constructor() {
    super();
    this.name = "false";
    SelfFalse.instanceValue = this;
  }

  static instance(): SelfFalse {
    if (!SelfFalse.instanceValue) new SelfFalse();
    return SelfFalse.instanceValue!;
  }

  getValue(): boolean {
    return false;
  }

  toString(): string {
    return "false";
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
}

export function SelfBoolean(value: boolean): SelfTrue | SelfFalse {
  return value ? SelfTrue.instance() : SelfFalse.instance();
}

export interface VectorOptions extends SelfObjectOptions {
  indexable?: any[];
}

export class SelfObjectVector extends SelfObject {
  indexable: any[];

  constructor(options: VectorOptions = {}) {
    super(options);
    this.name = "a vector";
    this.indexable = options.indexable ?? [];
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const isUnvisited = !visited.includes(this);
    const result = super.asDict(visited);
    result.slots = {};
    for (let index = 0; index < this.indexable.length; index++) {
      const name = `<${index}>`;
      const slot = new SelfSlot(name, this.indexable[index]);
      result.slots[name] = slot.asDict([...visited], isUnvisited);
    }
    return result;
  }
}

export class SelfByteVector extends SelfObjectVector {
  constructor(value: string, slots?: Map<string, SelfSlot>) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.indexable = [...value].map((character) => new SelfInteger(character.charCodeAt(0)));
  }

  toString(): string {
    return `SelfByteVector: ${this.indexable.map((item) => item.toString())}`;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.annotation = this.indexable.map((item) => item.getValue());
    result.alt_string = true;
    return result;
  }
}

export class SelfString extends SelfByteVector {
  constructor(value: string, slots?: Map<string, SelfSlot>, addTraits = true) {
    super(value);
    this.name = `'${this.getValue()}'`;
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    if (addTraits) {
      try {
        const traits = SelfLobby.getLobby()
          .slots.get("traits")!
          .value.passUnaryMessage("canonicalString");
        this.parentSlots.set("parent", new SelfSlot("parent", traits));
      } catch {
        // No string traits object available yet.
      }
    }
  }

  getValue(): string {
    return this.indexable.map((item) => String.fromCharCode(item.getValue())).join("");
  }

  toString(): string {
    return `SelfString: (indexable=${this.indexable.map((item) => item.toString())})`;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    let result: Record<string, any>;
    if (CONFIG.USE_ALT_STRING) {
      visited.push(this);
      result = {};
    } else {
      result = super.asDict(visited);
    }
    result.type = "SelfString";
    result.annotation = this.getValue();
    result.alt_string = true;
    return result;
  }
}

// ---------------------------------------------------------------------------
// Headless GUI widgets (the browser has no Kivy)
// ---------------------------------------------------------------------------

export class HeadlessWidget {
  text: string;
  sizeHint: [number, number];
  posHint: { x: number; y: number };
  pos: [number, number];
  size: [number, number];
  width: number;
  height: number;
  orientation: string;
  backgroundColor: number[] = [0, 0, 0, 0];
  children: HeadlessWidget[];
  parent: HeadlessWidget | null;
  minimumHeight = 0;
  minimumWidth = 0;
  callbacks: Map<string, (...args: any[]) => void>;
  [key: string]: any;

  constructor(options: Record<string, any> = {}) {
    this.text = options.text ?? "";
    this.sizeHint = options.size_hint ?? [1.0, 1.0];
    this.posHint = options.pos_hint ?? { x: 0.0, y: 0.0 };
    this.pos = options.pos ?? [0, 0];
    this.size = options.size ?? [100, 100];
    this.width = options.width ?? this.size[0];
    this.height = options.height ?? this.size[1];
    this.orientation = options.orientation ?? "vertical";
    this.background_color = options.background_color ?? [0, 0, 0, 0];
    this.children = [];
    this.parent = null;
    this.minimum_height = 0;
    this.minimum_width = 0;
    this.callbacks = new Map();
    Object.assign(this, options);
  }

  get size_hint(): [number, number] {
    return this.sizeHint;
  }

  set size_hint(value: [number, number]) {
    this.sizeHint = value;
  }

  get size_hint_x(): number {
    return this.sizeHint[0];
  }

  set size_hint_x(value: number) {
    this.sizeHint = [value, this.sizeHint[1]];
  }

  get size_hint_y(): number {
    return this.sizeHint[1];
  }

  set size_hint_y(value: number) {
    this.sizeHint = [this.sizeHint[0], value];
  }

  get pos_hint(): { x: number; y: number } {
    return this.posHint;
  }

  set pos_hint(value: { x: number; y: number }) {
    this.posHint = value;
  }

  get background_color(): number[] {
    return this.backgroundColor;
  }

  set background_color(value: number[]) {
    this.backgroundColor = value;
  }

  get minimum_height(): number {
    return this.minimumHeight;
  }

  set minimum_height(value: number) {
    this.minimumHeight = value;
  }

  get minimum_width(): number {
    return this.minimumWidth;
  }

  set minimum_width(value: number) {
    this.minimumWidth = value;
  }

  bind(callbacks: Record<string, (...args: any[]) => void>): void {
    for (const [name, callback] of Object.entries(callbacks)) this.callbacks.set(name, callback);
  }

  dispatch(name: string): void {
    const callback = this.callbacks.get(name);
    if (callback) callback(this);
  }

  add_widget(widget: HeadlessWidget): void {
    widget.parent = this;
    this.children.push(widget);
  }

  remove_widget(widget: HeadlessWidget): void {
    const index = this.children.indexOf(widget);
    if (index >= 0) this.children.splice(index, 1);
    if (widget.parent === this) widget.parent = null;
  }

  get_parent_window(): HeadlessWidget | null {
    return null;
  }
}

export class SelfGUIObject extends SelfObject {
  kivyWidget: HeadlessWidget;

  constructor() {
    super();
    this.name = "a gui object";
    this.kivyWidget = new HeadlessWidget();
  }

  add_widget(selfWidget: SelfGUIObject): SelfGUIObject {
    try {
      this.kivyWidget.add_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.ADD_WIDGET_ERROR);
    }
    return this;
  }

  remove_widget(selfWidget: SelfGUIObject): SelfGUIObject {
    try {
      this.kivyWidget.remove_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }

  close(_argument: any): SelfGUIObject {
    try {
      this.kivyWidget.parent?.remove_widget(this.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }

  set_position(posObject: SelfObject): SelfGUIObject {
    this.kivyWidget.pos_hint = {
      x: posObject.slots.get("x")!.value.getValue(),
      y: posObject.slots.get("y")!.value.getValue(),
    };
    return this;
  }

  get_position(_argument: any): SelfObject {
    const pos = this.kivyWidget.pos_hint;
    return new SelfObject({
      slots: new Map([
        ["x", new SelfSlot("x", new SelfFloat(pos.x))],
        ["y", new SelfSlot("y", new SelfFloat(pos.y))],
      ]),
    });
  }

  set_size(sizeObject: SelfObject): SelfGUIObject {
    const guiParent = this.slots.get("gui_parent")?.value;
    if (guiParent instanceof SelfScrollableContainer) {
      this.kivyWidget.width =
        sizeObject.slots.get("width")!.value.getValue() * guiParent.kivyWidget.width;
      this.kivyWidget.height =
        sizeObject.slots.get("height")!.value.getValue() * guiParent.kivyWidget.height;
    } else {
      this.kivyWidget.size_hint = [
        sizeObject.slots.get("width")!.value.getValue(),
        sizeObject.slots.get("height")!.value.getValue(),
      ];
    }
    return this;
  }

  get_size(_argument: any): SelfObject {
    const guiParent = this.slots.get("gui_parent")?.value;
    let size: [number, number];
    if (guiParent instanceof SelfScrollableContainer) {
      size = [
        this.kivyWidget.width / guiParent.kivyWidget.width,
        this.kivyWidget.height / guiParent.kivyWidget.height,
      ];
    } else {
      size = this.kivyWidget.size_hint;
    }
    return new SelfObject({
      slots: new Map([
        ["width", new SelfSlot("width", new SelfFloat(Number(size[0])))],
        ["height", new SelfSlot("height", new SelfFloat(Number(size[1])))],
      ]),
    });
  }

  set_color(argObject: SelfObject): SelfGUIObject {
    this.kivyWidget.background_color = [
      argObject.slots.get("r")!.value.getValue(),
      argObject.slots.get("g")!.value.getValue(),
      argObject.slots.get("b")!.value.getValue(),
      argObject.slots.get("a")!.value.getValue(),
    ];
    return this;
  }
}

export class SelfTextGUIObject extends SelfGUIObject {
  get_text(_argument: any): SelfString {
    return new SelfString(this.kivyWidget.text);
  }

  set_text(newText: SelfString): SelfGUIObject {
    this.kivyWidget.text = newText.getValue();
    return this;
  }
}

class SelfButtonWidget extends HeadlessWidget {
  static MAX_FONT_SIZE = 16;
  static FONT_SCALE_RATE = 86;
  static TEXT_AREA = [1, 1];
}

export class SelfButton extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfButtonWidget({ text: "New Button", pos_hint: { x: 0.0, y: 0.0 } });
    this.kivyWidget.bind({
      on_press: (event: any) => this.on_press_callback(event),
      on_release: (event: any) => this.on_release_callback(event),
    });
  }

  on_press_callback(_event: any): void {
    try {
      this.passUnaryMessage("onPress");
    } catch {
      // ignore callback errors like the Python implementation
    }
  }

  on_release_callback(_event: any): void {
    try {
      this.passUnaryMessage("onRelease");
    } catch {
      // ignore callback errors like the Python implementation
    }
  }

  clone(): SelfButton {
    const clone = super.clone() as SelfButton;
    clone.kivyWidget = new SelfButtonWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint,
    });
    clone.kivyWidget.bind({
      on_press: (event: any) => clone.on_press_callback(event),
      on_release: (event: any) => clone.on_release_callback(event),
    });
    return clone;
  }

  toString(): string {
    return "SelfButton";
  }
}

class SelfLabelWidget extends HeadlessWidget {
  static MAX_FONT_SIZE = 16;
  static FONT_SCALE_RATE = 86;
  static TEXT_AREA = [0.95, 1];
}

export class SelfLabel extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfLabelWidget({ text: "New Label", pos_hint: { x: 0.0, y: 0.0 } });
  }

  clone(): SelfLabel {
    const clone = super.clone() as SelfLabel;
    clone.kivyWidget = new SelfLabelWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint,
    });
    return clone;
  }

  toString(): string {
    return `SelfLabel: text='${this.kivyWidget.text}' size_hint=${this.kivyWidget.size_hint} pos_hint=${JSON.stringify(this.kivyWidget.pos_hint)}`;
  }
}

export class SelfTextInput extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new HeadlessWidget({
      text: "",
      pos_hint: { x: 0.0, y: 0.0 },
      size_hint: [1.0, 1.0],
    });
  }

  clone(): SelfTextInput {
    const clone = super.clone() as SelfTextInput;
    clone.kivyWidget = new HeadlessWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint,
    });
    return clone;
  }

  toString(): string {
    return "SelfTextInput";
  }
}

class SelfObjectWindow extends HeadlessWidget {
  constructor(options: Record<string, any> = {}) {
    super(options);
    this.background_color = [0.1, 0.4, 0.4, 1];
    this.size_hint = (options.size_hint as [number, number]) ?? [1.0, 1.0];
  }
}

export class SelfContainer extends SelfGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfObjectWindow();
  }

  get_orientation(_argument: any): SelfString {
    return new SelfString(this.kivyWidget.orientation);
  }

  set_orientation(argString: SelfString): SelfContainer {
    this.kivyWidget.orientation = argString.getValue();
    return this;
  }

  set_position(posObject: SelfObject): SelfContainer {
    const parentWindow = this.kivyWidget.get_parent_window();
    const parentWidth = parentWindow ? parentWindow.width : 1;
    const parentHeight = parentWindow ? parentWindow.height : 1;
    this.kivyWidget.pos = [
      posObject.slots.get("x")!.value.getValue() * parentWidth,
      posObject.slots.get("y")!.value.getValue() * parentHeight,
    ];
    return this;
  }

  get_position(_argument: any): SelfObject {
    const parentWindow = this.kivyWidget.get_parent_window();
    const parentWidth = parentWindow ? parentWindow.width : 1;
    const parentHeight = parentWindow ? parentWindow.height : 1;
    const pos = this.kivyWidget.pos;
    return new SelfObject({
      slots: new Map([
        ["x", new SelfSlot("x", new SelfFloat(pos[0] / parentWidth))],
        ["y", new SelfSlot("y", new SelfFloat(pos[1] / parentHeight))],
      ]),
    });
  }

  clone(): SelfContainer {
    const clone = super.clone() as SelfContainer;
    clone.kivyWidget = new SelfObjectWindow({
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint,
      orientation: this.kivyWidget.orientation,
      background_color: this.kivyWidget.background_color,
    });
    return clone;
  }
}

export class SelfCanvas extends SelfGUIObject {
  constructor(_kivyWidget: any = null) {
    super();
    this.kivyWidget = new HeadlessWidget();
  }

  toString(): string {
    return "SelfCanvas";
  }
}

class SelfGridLayout extends HeadlessWidget {}
class SelfScrollView extends HeadlessWidget {}

export class SelfScrollableContainer extends SelfGUIObject {
  verticalOrientation: boolean;
  layout: HeadlessWidget;

  constructor() {
    super();
    this.verticalOrientation = true;
    this.layout = new SelfGridLayout();
    this.kivyWidget = new SelfScrollView();
    this.setup_object();
  }

  setup_object(): void {
    this.kivyWidget = new SelfScrollView();
    this.layout = new SelfGridLayout();
    this.kivyWidget.add_widget(this.layout);
  }

  add_widget(selfWidget: SelfGUIObject): SelfScrollableContainer {
    try {
      if (this.verticalOrientation) {
        const sizeY = selfWidget.kivyWidget.size_hint_y;
        selfWidget.kivyWidget.size_hint_y = null as any;
        selfWidget.kivyWidget.height = sizeY * this.kivyWidget.height;
      } else {
        const sizeX = selfWidget.kivyWidget.size_hint_x;
        selfWidget.kivyWidget.size_hint_x = null as any;
        selfWidget.kivyWidget.width = sizeX * this.kivyWidget.width;
      }
      this.layout.add_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.ADD_WIDGET_ERROR);
    }
    return this;
  }

  get_orientation(_argument: any): SelfString {
    return new SelfString(this.verticalOrientation ? "vertical" : "horizontal");
  }

  set_orientation_clone(argString: SelfString): SelfScrollableContainer {
    this.verticalOrientation = argString.getValue() === "vertical";
    this.setup_object();
    return this;
  }

  remove_widget(selfWidget: SelfGUIObject): SelfScrollableContainer {
    try {
      this.layout.remove_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }

  clone(): SelfScrollableContainer {
    const clone = super.clone() as SelfScrollableContainer;
    clone.setup_object();
    clone.kivyWidget.size_hint = this.kivyWidget.size_hint;
    clone.kivyWidget.size = this.kivyWidget.size;
    clone.kivyWidget.pos_hint = this.kivyWidget.pos_hint;
    return clone;
  }
}

// ---------------------------------------------------------------------------
// Lobby
// ---------------------------------------------------------------------------

export class SelfLobby extends SelfObject {
  static lobby: SelfLobby | null = null;

  constructor() {
    const slots = new Map<string, SelfSlot>();
    slots.set("lobby", new SelfSlot("lobby", undefined));
    slots.set(
      "mixins",
      new SelfSlot("mixins", new SelfObject({ annotation: "mixins", altString: true })),
    );
    slots.set(
      "shell",
      new SelfSlot("shell", new SelfObject({ annotation: "shell", altString: true })),
    );
    slots.set(
      "traits",
      new SelfSlot("traits", new SelfObject({ annotation: "traits", altString: true })),
    );

    const globalsSlots = new Map<string, SelfSlot>();
    globalsSlots.set("vector", new SelfSlot("vector", new SelfObjectVector()));
    globalsSlots.set(
      "nil",
      new SelfSlot("nil", new SelfObject({ annotation: "nil", altString: true })),
    );
    globalsSlots.set("byteVector", new SelfSlot("byteVector", new SelfByteVector("")));
    globalsSlots.set("string", new SelfSlot("string", new SelfString("", undefined, false)));
    globalsSlots.set(
      "mutableString",
      new SelfSlot("mutableString", new SelfString("", undefined, false)),
    );
    globalsSlots.set("container", new SelfSlot("container", new SelfContainer()));
    globalsSlots.set("textInput", new SelfSlot("textInput", new SelfTextInput()));
    globalsSlots.set("button", new SelfSlot("button", new SelfButton()));
    globalsSlots.set("label", new SelfSlot("label", new SelfLabel()));
    globalsSlots.set("canvas", new SelfSlot("canvas", new SelfCanvas(null)));
    globalsSlots.set(
      "scrollableContainer",
      new SelfSlot("scrollableContainer", new SelfScrollableContainer()),
    );

    const parentSlots = new Map<string, SelfSlot>();
    parentSlots.set(
      "defaultBehavior",
      new SelfSlot(
        "defaultBehavior",
        new SelfObject({ annotation: "defaultBehavior", altString: true }),
      ),
    );
    parentSlots.set(
      "globals",
      new SelfSlot(
        "globals",
        new SelfObject({ slots: globalsSlots, annotation: "globals", altString: true }),
      ),
    );

    super({ slots, parentSlots });
    slots.get("lobby")!.value = this;
    this.name = "lobby";
    SelfLobby.lobby = this;
  }

  toString(): string {
    let output = "SelfObject:{Slots = [";
    for (const key of this.slots.keys()) {
      output += key === "lobby" ? "lobby," : `${this.slots.get(key)},`;
    }
    output += "], Argument Slots = [";
    for (const key of this.argSlots.keys()) output += `${this.argSlots.get(key)},`;
    output += "], Parent Slots = [";
    for (const key of this.parentSlots.keys()) output += `${this.parentSlots.get(key)},`;
    output += `], code={${this.code === null ? "None" : this.code}}`;
    return output + "}";
  }

  static getLobby(): SelfLobby {
    if (!SelfLobby.lobby) SelfLobby.lobby = new SelfLobby();
    return SelfLobby.lobby;
  }

  asDict(visited: SelfObject[]): Record<string, any> {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
}
