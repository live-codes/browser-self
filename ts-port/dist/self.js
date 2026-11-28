/*! @live-codes/self - MIT. Self interpreter in TypeScript. */

// src/self/messages.ts
var Messages = {
  LOOKUP_ERROR_GENERIC: "Lookup error",
  LOOKUP_ERROR_NO_SLOT: "Lookup error, '{}' not found",
  LOOKUP_ERROR_MULTIPLE_SLOTS: "Lookup error: more than one matching slot for the name '{}'",
  NOT_A_KEYWORD_SLOT: "Not a keyword slot",
  INVALID_NUMBER_ARG_SLOTS: "Wrong number of argument slots",
  INVALID_UNARY_RECEIVER: "Attempted to pass unary message to invalid receiver.",
  INVALID_BINARY_RECEIVER: "Attempted to pass binary message to invalid receiver.",
  INVALID_KEYWORD_RECEIVER: "Attempted to pass keyword message to invalid receiver.",
  SYNTAX_ERROR_AT_TOKEN: "Syntax error at token: '{}'",
  INVALID_ESCAPE_CHARACTER: "Invalid escape character: '{}'.",
  EMPTY_OBJECT_WITH_ARG: "Empty objects cannot have arguments.",
  INVALID_PRIMITIVE_OPERANDS: "Invalid operands for primitive '{}': '{}' and '{}'",
  PRIMITIVE_NOT_DEFINED: "Primitive '{}' not defined",
  GENERIC_ERROR: "Unknown error occurred: {}.",
  INVALID_BASE: "Integers may only be written using bases from 2 to 36.",
  INVALID_DIGIT: "The digit '{}' is not appropriate for the base '{}'.",
  NUMBER_NOT_VERIFIED: "The {} '{}' in the input was never verified.",
  MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION: "Cannot have multiple expressions inside a sub-expression",
  SLOT_ALREADY_DEFINED: "The slot '{}' is already defined.",
  NO_DELEGATEE_SLOT: "No '{}' delegatee slot was found.",
  ENCLOSING_METHOD_HAS_RETURNED: "Cannot run a block after its enclosing method has returned.",
  BAD_TYPE_ERROR: "The '{}' primitive failed. Either the receiver or one of its arguments are of a bad type.",
  LOBBY_OBJECT_FAILED: "Failed to assign '{}' from lobby. Objects may not function as intended.",
  FILE_NOT_FOUND: "Could not find the file '{}'.",
  IMMUTABLE_ERROR: "Can not modify an immutable string.",
  BOOTSTRAP_FAILED: "Bootstrap initialization failed. Unexpected behavior may occur.",
  PROXY_ERROR: "An error occurred while calling the proxy method '{}'.",
  ADD_WIDGET_ERROR: "An error occurred while adding a widget.",
  REMOVE_WIDGET_ERROR: "An error occurred while removing a widget."
};
function formatMessage(template, ...args) {
  let index = 0;
  return template.replace(/\{\}/g, () => String(args[index++]));
}

// src/self/errors.ts
var SelfException = class extends Error {
  constructor(message) {
    super(message);
    this.name = "SelfException";
  }
};
var SelfParsingError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "SelfParsingError";
  }
};

// src/self/config.ts
var CONFIG = {
  MAX_OBJECT_DEPTH: 2,
  MAX_LIST_LENGTH: 7,
  COLOR: false,
  TAB_SIZE: 2,
  LIMIT_SLOT_ANNOTATIONS: true,
  LIMIT_CODE: true,
  MAX_ANNOTATION_SIZE: 30,
  USE_CODE_STRING: true,
  USE_ALT_STRING: false,
  REMOVE_ANNOTATIONS: true,
  USE_TEST_PRINTER: false
};
var COLORS = {
  HEADER: "\x1B[95m",
  YELLOW: "\x1B[38;2;255;230;120m",
  BLUE: "\x1B[38;2;140;255;215m",
  GREEN: "\x1B[38;2;0;255;0m",
  RED: "\x1B[38;2;180;60;60m",
  ORANGE: "\x1B[38;2;255;140;60m",
  ENDC: "\x1B[0m"
};
var OBJECT_COLORS = {
  warn: COLORS.RED,
  annotation: COLORS.ORANGE,
  code: COLORS.BLUE,
  type: COLORS.YELLOW,
  slot_name: COLORS.HEADER
};
function addColor(value, type) {
  if (!CONFIG.COLOR) return value;
  return `${OBJECT_COLORS[type]}${value}${COLORS.ENDC}`;
}

// src/self/primitiveRegistry.ts
var primitiveDict = /* @__PURE__ */ new Map();
function installPrimitiveDict(dict) {
  primitiveDict.clear();
  for (const [key, value] of dict) primitiveDict.set(key, value);
}
function getPrimitive(name) {
  return primitiveDict.get(name);
}

// src/self/core.ts
function boolString(value) {
  return value ? "True" : "False";
}
function keywordListString(value) {
  if (value === void 0 || value === null) return "None";
  return "[" + value.map((entry) => `'${entry}'`).join(", ") + "]";
}
var SelfSlot = class _SelfSlot {
  name;
  value;
  isImmutable;
  keywordList;
  annotations;
  declaredCtx;
  constructor(name, value, isImmutable = false, keywordList, annotations = []) {
    this.name = name;
    this.value = value;
    this.isImmutable = isImmutable;
    this.keywordList = keywordList;
    this.annotations = [...annotations];
    this.declaredCtx = void 0;
  }
  toString() {
    return `SelfSlot:{name='${this.name}', value={${this.value === void 0 ? "None" : this.value}}, is_immutable='${boolString(this.isImmutable)}', keyword_list='${keywordListString(this.keywordList)}', annotations='${this.annotations.join("-")}'}`;
  }
  callMethod(receiver, args = []) {
    if (this.value && this.value.code) {
      const clone = this.value.clone();
      if (!clone.isBlockMethod) {
        clone.parentSlots.set("self", new _SelfSlot("self", receiver, true));
      }
      let index = 0;
      for (const key of clone.argSlots.keys()) {
        clone.slots.set(key, new _SelfSlot(key, args[index]));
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
  clone() {
    const clone = Object.create(Object.getPrototypeOf(this));
    Object.assign(clone, this);
    clone.annotations = [...this.annotations];
    return clone;
  }
  asDict(visited, includeValue) {
    return {
      type: this.constructor.name,
      name: this.name,
      annotations: this.annotations,
      value: this.value && includeValue ? this.value.asDict(visited) : null,
      is_immutable: this.isImmutable
    };
  }
};
var SelfObject = class {
  slots;
  argSlots;
  parentSlots;
  annotation;
  code;
  nonlocalReturn;
  nonlocalReturnContext;
  isBlockMethod;
  hasReturned;
  codeString;
  altString;
  guiRepresentation;
  name;
  declaredCtx;
  constructor(options = {}) {
    this.slots = options.slots ?? /* @__PURE__ */ new Map();
    this.argSlots = options.argSlots ?? /* @__PURE__ */ new Map();
    this.parentSlots = options.parentSlots ?? /* @__PURE__ */ new Map();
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
  toString() {
    let output2 = `SelfObject:{ '${this.annotation}' Slots = [`;
    for (const key of this.slots.keys()) output2 += `${this.slots.get(key)},`;
    output2 += "], Argument Slots = [";
    for (const key of this.argSlots.keys()) output2 += `${this.argSlots.get(key)},`;
    output2 += "], Parent Slots = [";
    for (const key of this.parentSlots.keys()) output2 += `${this.parentSlots.get(key)},`;
    output2 += `], code={${this.code === null ? "None" : this.code}}`;
    output2 += `, nonlocal_return=${boolString(this.nonlocalReturn)}`;
    return output2 + "}";
  }
  passUnaryMessage(message) {
    if (message[0] === "_") return this.handlePrimitiveMethod(message);
    return this.lookup(message, /* @__PURE__ */ new Set()).callMethod(this);
  }
  passBinaryMessage(message, arg) {
    return this.lookup(message, /* @__PURE__ */ new Set()).callMethod(this, [arg]);
  }
  passKeywordMessage(message, argList) {
    if (message[0] === "_") return this.handlePrimitiveMethod(message, argList);
    return this.lookup(message, /* @__PURE__ */ new Set()).callMethod(this, argList);
  }
  handlePrimitiveMethod(message, argList) {
    const primitive = getPrimitive(message);
    if (!primitive) throw new SelfException(formatMessage(Messages.PRIMITIVE_NOT_DEFINED, message));
    return primitive(this, argList);
  }
  lookup(selector, visited) {
    const matches = this.lookupHelper(selector, visited);
    if (matches.size === 1) return matches.values().next().value;
    if (matches.size === 0)
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, selector));
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_MULTIPLE_SLOTS, selector));
  }
  lookupHelper(selector, visited) {
    if (visited.has(this)) return /* @__PURE__ */ new Set();
    const lexicalSlot = this.slots.get("l ");
    const declaredCtx = lexicalSlot ? lexicalSlot.value : this;
    if (this.slots.has(selector)) {
      const slot = this.slots.get(selector);
      slot.declaredCtx = declaredCtx;
      return /* @__PURE__ */ new Set([slot]);
    }
    if (this.parentSlots.has(selector)) {
      const slot = this.parentSlots.get(selector);
      slot.declaredCtx = declaredCtx;
      return /* @__PURE__ */ new Set([slot]);
    }
    return this.parentLookup(selector, visited);
  }
  parentLookup(selector, visited) {
    let matches = /* @__PURE__ */ new Set();
    for (const name of this.parentSlots.keys()) {
      const nextVisited = new Set(visited);
      nextVisited.add(this);
      matches = unionSlots(
        matches,
        this.parentSlots.get(name).value.lookupHelper(selector, nextVisited)
      );
    }
    return matches;
  }
  setSlot(slotName, value) {
    const matchingSlot = this.lookup(slotName, /* @__PURE__ */ new Set());
    if (matchingSlot.isImmutable) {
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, slotName + ":"));
    }
    matchingSlot.value = value;
  }
  setNonlocalReturn(value) {
    this.nonlocalReturn = value;
  }
  undirectedResend(selector, argList) {
    const runCtx = this.getNonBlockParent();
    const matches = this.declaredCtx.parentLookup(selector, /* @__PURE__ */ new Set());
    if (matches.size === 0)
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, selector));
    if (matches.size === 1)
      return matches.values().next().value.callMethod(runCtx, argList);
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_MULTIPLE_SLOTS, selector));
  }
  directedResend(delegateeName, selector, argList) {
    const runCtx = this.getNonBlockParent();
    const ctx = this.declaredCtx;
    if (!ctx.slots.has(delegateeName) && !ctx.parentSlots.has(delegateeName)) {
      throw new SelfException(formatMessage(Messages.NO_DELEGATEE_SLOT, delegateeName));
    }
    const matchingSlot = ctx.slots.has(delegateeName) ? ctx.slots.get(delegateeName).value.lookup(selector, /* @__PURE__ */ new Set()) : ctx.parentSlots.get(delegateeName).value.lookup(selector, /* @__PURE__ */ new Set());
    return matchingSlot.callMethod(runCtx, argList);
  }
  copySlotsOf(other) {
    this.slots = other.slots;
    this.argSlots = other.argSlots;
    this.parentSlots = other.parentSlots;
  }
  clone() {
    const clone = Object.create(Object.getPrototypeOf(this));
    Object.assign(clone, this);
    clone.slots = new Map([...this.slots].map(([key, value]) => [key, value.clone()]));
    clone.argSlots = new Map([...this.argSlots].map(([key, value]) => [key, value.clone()]));
    clone.parentSlots = new Map([...this.parentSlots].map(([key, value]) => [key, value.clone()]));
    clone.guiRepresentation = null;
    return clone;
  }
  asDict(visited) {
    const isUnvisited = !visited.includes(this);
    visited.push(this);
    let count = 0;
    const lengthCheck = () => {
      count += 1;
      return count - 1 < CONFIG.MAX_LIST_LENGTH + 2;
    };
    const parentSlots = {};
    for (const key of this.parentSlots.keys()) {
      if (lengthCheck())
        parentSlots[key + "*"] = this.parentSlots.get(key).asDict(visited, isUnvisited);
    }
    const argSlots = {};
    for (const key of this.argSlots.keys()) {
      if (lengthCheck()) argSlots[":" + key] = this.argSlots.get(key).asDict(visited, isUnvisited);
    }
    const slots = {};
    for (const key of this.slots.keys()) {
      if (!this.argSlots.has(key) && lengthCheck())
        slots[key] = this.slots.get(key).asDict(visited, isUnvisited);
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
    const result = {
      type: this.constructor.name,
      annotation: this.annotation,
      slots: allSlots,
      code_string: this.codeString,
      code: this.code,
      alt_string: false
    };
    if (this.altString) result.alt_string = true;
    return result;
  }
  getName() {
    return this.name ?? "a slots object";
  }
  getNonBlockParent() {
    if (this.parentSlots.has("self")) return this.parentSlots.get("self").value;
    if (this.parentSlots.has(""))
      return this.parentSlots.get("").value.getNonBlockParent();
    throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, "self"));
  }
};
function unionSlots(a, b) {
  const result = new Set(a);
  for (const item of b) result.add(item);
  return result;
}
var SelfInteger = class extends SelfObject {
  value;
  constructor(value, slots) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.value = typeof value === "number" ? value : Number(value);
    this.name = String(this.getValue());
    try {
      const traits = SelfLobby.getLobby().slots.get("traits").value.passUnaryMessage("smallInt");
      this.parentSlots.set("parent", new SelfSlot("parent", traits));
    } catch {
    }
  }
  getValue() {
    return this.value;
  }
  toString() {
    return `SelfInteger: (value='${this.value}')`;
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.annotation = this.value;
    result.alt_string = true;
    return result;
  }
};
var SelfFloat = class extends SelfObject {
  value;
  constructor(value, slots) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.value = typeof value === "number" ? value : Number(value);
    this.name = String(this.getValue());
    try {
      const traits = SelfLobby.getLobby().slots.get("traits").value.passUnaryMessage("float");
      this.parentSlots.set("parent", new SelfSlot("parent", traits));
    } catch {
    }
  }
  getValue() {
    return this.value;
  }
  toString() {
    return `SelfFloat: (value='${this.value}')`;
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.annotation = this.value;
    result.alt_string = true;
    return result;
  }
};
var SelfTrue = class _SelfTrue extends SelfObject {
  static instanceValue = null;
  constructor() {
    super();
    this.name = "true";
    _SelfTrue.instanceValue = this;
  }
  static instance() {
    if (!_SelfTrue.instanceValue) new _SelfTrue();
    return _SelfTrue.instanceValue;
  }
  getValue() {
    return true;
  }
  toString() {
    return "true";
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
};
var SelfFalse = class _SelfFalse extends SelfObject {
  static instanceValue = null;
  constructor() {
    super();
    this.name = "false";
    _SelfFalse.instanceValue = this;
  }
  static instance() {
    if (!_SelfFalse.instanceValue) new _SelfFalse();
    return _SelfFalse.instanceValue;
  }
  getValue() {
    return false;
  }
  toString() {
    return "false";
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
};
function SelfBoolean(value) {
  return value ? SelfTrue.instance() : SelfFalse.instance();
}
var SelfObjectVector = class extends SelfObject {
  indexable;
  constructor(options = {}) {
    super(options);
    this.name = "a vector";
    this.indexable = options.indexable ?? [];
  }
  asDict(visited) {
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
};
var SelfByteVector = class extends SelfObjectVector {
  constructor(value, slots) {
    super();
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    this.indexable = [...value].map((character) => new SelfInteger(character.charCodeAt(0)));
  }
  toString() {
    return `SelfByteVector: ${this.indexable.map((item) => item.toString())}`;
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.annotation = this.indexable.map((item) => item.getValue());
    result.alt_string = true;
    return result;
  }
};
var SelfString = class extends SelfByteVector {
  constructor(value, slots, addTraits = true) {
    super(value);
    this.name = `'${this.getValue()}'`;
    if (slots) for (const [key, slot] of slots) this.slots.set(key, slot);
    if (addTraits) {
      try {
        const traits = SelfLobby.getLobby().slots.get("traits").value.passUnaryMessage("canonicalString");
        this.parentSlots.set("parent", new SelfSlot("parent", traits));
      } catch {
      }
    }
  }
  getValue() {
    return this.indexable.map((item) => String.fromCharCode(item.getValue())).join("");
  }
  toString() {
    return `SelfString: (indexable=${this.indexable.map((item) => item.toString())})`;
  }
  asDict(visited) {
    let result;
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
};
var HeadlessWidget = class {
  text;
  sizeHint;
  posHint;
  pos;
  size;
  width;
  height;
  orientation;
  backgroundColor = [0, 0, 0, 0];
  children;
  parent;
  minimumHeight = 0;
  minimumWidth = 0;
  callbacks;
  constructor(options = {}) {
    this.text = options.text ?? "";
    this.sizeHint = options.size_hint ?? [1, 1];
    this.posHint = options.pos_hint ?? { x: 0, y: 0 };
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
    this.callbacks = /* @__PURE__ */ new Map();
    Object.assign(this, options);
  }
  get size_hint() {
    return this.sizeHint;
  }
  set size_hint(value) {
    this.sizeHint = value;
  }
  get size_hint_x() {
    return this.sizeHint[0];
  }
  set size_hint_x(value) {
    this.sizeHint = [value, this.sizeHint[1]];
  }
  get size_hint_y() {
    return this.sizeHint[1];
  }
  set size_hint_y(value) {
    this.sizeHint = [this.sizeHint[0], value];
  }
  get pos_hint() {
    return this.posHint;
  }
  set pos_hint(value) {
    this.posHint = value;
  }
  get background_color() {
    return this.backgroundColor;
  }
  set background_color(value) {
    this.backgroundColor = value;
  }
  get minimum_height() {
    return this.minimumHeight;
  }
  set minimum_height(value) {
    this.minimumHeight = value;
  }
  get minimum_width() {
    return this.minimumWidth;
  }
  set minimum_width(value) {
    this.minimumWidth = value;
  }
  bind(callbacks) {
    for (const [name, callback] of Object.entries(callbacks)) this.callbacks.set(name, callback);
  }
  dispatch(name) {
    const callback = this.callbacks.get(name);
    if (callback) callback(this);
  }
  add_widget(widget) {
    widget.parent = this;
    this.children.push(widget);
  }
  remove_widget(widget) {
    const index = this.children.indexOf(widget);
    if (index >= 0) this.children.splice(index, 1);
    if (widget.parent === this) widget.parent = null;
  }
  get_parent_window() {
    return null;
  }
};
var SelfGUIObject = class extends SelfObject {
  kivyWidget;
  constructor() {
    super();
    this.name = "a gui object";
    this.kivyWidget = new HeadlessWidget();
  }
  add_widget(selfWidget) {
    try {
      this.kivyWidget.add_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.ADD_WIDGET_ERROR);
    }
    return this;
  }
  remove_widget(selfWidget) {
    try {
      this.kivyWidget.remove_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }
  close(_argument) {
    try {
      this.kivyWidget.parent?.remove_widget(this.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }
  set_position(posObject) {
    this.kivyWidget.pos_hint = {
      x: posObject.slots.get("x").value.getValue(),
      y: posObject.slots.get("y").value.getValue()
    };
    return this;
  }
  get_position(_argument) {
    const pos = this.kivyWidget.pos_hint;
    return new SelfObject({
      slots: /* @__PURE__ */ new Map([
        ["x", new SelfSlot("x", new SelfFloat(pos.x))],
        ["y", new SelfSlot("y", new SelfFloat(pos.y))]
      ])
    });
  }
  set_size(sizeObject) {
    const guiParent = this.slots.get("gui_parent")?.value;
    if (guiParent instanceof SelfScrollableContainer) {
      this.kivyWidget.width = sizeObject.slots.get("width").value.getValue() * guiParent.kivyWidget.width;
      this.kivyWidget.height = sizeObject.slots.get("height").value.getValue() * guiParent.kivyWidget.height;
    } else {
      this.kivyWidget.size_hint = [
        sizeObject.slots.get("width").value.getValue(),
        sizeObject.slots.get("height").value.getValue()
      ];
    }
    return this;
  }
  get_size(_argument) {
    const guiParent = this.slots.get("gui_parent")?.value;
    let size;
    if (guiParent instanceof SelfScrollableContainer) {
      size = [
        this.kivyWidget.width / guiParent.kivyWidget.width,
        this.kivyWidget.height / guiParent.kivyWidget.height
      ];
    } else {
      size = this.kivyWidget.size_hint;
    }
    return new SelfObject({
      slots: /* @__PURE__ */ new Map([
        ["width", new SelfSlot("width", new SelfFloat(Number(size[0])))],
        ["height", new SelfSlot("height", new SelfFloat(Number(size[1])))]
      ])
    });
  }
  set_color(argObject) {
    this.kivyWidget.background_color = [
      argObject.slots.get("r").value.getValue(),
      argObject.slots.get("g").value.getValue(),
      argObject.slots.get("b").value.getValue(),
      argObject.slots.get("a").value.getValue()
    ];
    return this;
  }
};
var SelfTextGUIObject = class extends SelfGUIObject {
  get_text(_argument) {
    return new SelfString(this.kivyWidget.text);
  }
  set_text(newText) {
    this.kivyWidget.text = newText.getValue();
    return this;
  }
};
var SelfButtonWidget = class extends HeadlessWidget {
  static MAX_FONT_SIZE = 16;
  static FONT_SCALE_RATE = 86;
  static TEXT_AREA = [1, 1];
};
var SelfButton = class extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfButtonWidget({ text: "New Button", pos_hint: { x: 0, y: 0 } });
    this.kivyWidget.bind({
      on_press: (event) => this.on_press_callback(event),
      on_release: (event) => this.on_release_callback(event)
    });
  }
  on_press_callback(_event) {
    try {
      this.passUnaryMessage("onPress");
    } catch {
    }
  }
  on_release_callback(_event) {
    try {
      this.passUnaryMessage("onRelease");
    } catch {
    }
  }
  clone() {
    const clone = super.clone();
    clone.kivyWidget = new SelfButtonWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint
    });
    clone.kivyWidget.bind({
      on_press: (event) => clone.on_press_callback(event),
      on_release: (event) => clone.on_release_callback(event)
    });
    return clone;
  }
  toString() {
    return "SelfButton";
  }
};
var SelfLabelWidget = class extends HeadlessWidget {
  static MAX_FONT_SIZE = 16;
  static FONT_SCALE_RATE = 86;
  static TEXT_AREA = [0.95, 1];
};
var SelfLabel = class extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfLabelWidget({ text: "New Label", pos_hint: { x: 0, y: 0 } });
  }
  clone() {
    const clone = super.clone();
    clone.kivyWidget = new SelfLabelWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint
    });
    return clone;
  }
  toString() {
    return `SelfLabel: text='${this.kivyWidget.text}' size_hint=${this.kivyWidget.size_hint} pos_hint=${JSON.stringify(this.kivyWidget.pos_hint)}`;
  }
};
var SelfTextInput = class extends SelfTextGUIObject {
  constructor() {
    super();
    this.kivyWidget = new HeadlessWidget({
      text: "",
      pos_hint: { x: 0, y: 0 },
      size_hint: [1, 1]
    });
  }
  clone() {
    const clone = super.clone();
    clone.kivyWidget = new HeadlessWidget({
      text: this.kivyWidget.text,
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint
    });
    return clone;
  }
  toString() {
    return "SelfTextInput";
  }
};
var SelfObjectWindow = class extends HeadlessWidget {
  constructor(options = {}) {
    super(options);
    this.background_color = [0.1, 0.4, 0.4, 1];
    this.size_hint = options.size_hint ?? [1, 1];
  }
};
var SelfContainer = class extends SelfGUIObject {
  constructor() {
    super();
    this.kivyWidget = new SelfObjectWindow();
  }
  get_orientation(_argument) {
    return new SelfString(this.kivyWidget.orientation);
  }
  set_orientation(argString) {
    this.kivyWidget.orientation = argString.getValue();
    return this;
  }
  set_position(posObject) {
    const parentWindow = this.kivyWidget.get_parent_window();
    const parentWidth = parentWindow ? parentWindow.width : 1;
    const parentHeight = parentWindow ? parentWindow.height : 1;
    this.kivyWidget.pos = [
      posObject.slots.get("x").value.getValue() * parentWidth,
      posObject.slots.get("y").value.getValue() * parentHeight
    ];
    return this;
  }
  get_position(_argument) {
    const parentWindow = this.kivyWidget.get_parent_window();
    const parentWidth = parentWindow ? parentWindow.width : 1;
    const parentHeight = parentWindow ? parentWindow.height : 1;
    const pos = this.kivyWidget.pos;
    return new SelfObject({
      slots: /* @__PURE__ */ new Map([
        ["x", new SelfSlot("x", new SelfFloat(pos[0] / parentWidth))],
        ["y", new SelfSlot("y", new SelfFloat(pos[1] / parentHeight))]
      ])
    });
  }
  clone() {
    const clone = super.clone();
    clone.kivyWidget = new SelfObjectWindow({
      size_hint: this.kivyWidget.size_hint,
      pos_hint: this.kivyWidget.pos_hint,
      orientation: this.kivyWidget.orientation,
      background_color: this.kivyWidget.background_color
    });
    return clone;
  }
};
var SelfCanvas = class extends SelfGUIObject {
  constructor(_kivyWidget = null) {
    super();
    this.kivyWidget = new HeadlessWidget();
  }
  toString() {
    return "SelfCanvas";
  }
};
var SelfGridLayout = class extends HeadlessWidget {
};
var SelfScrollView = class extends HeadlessWidget {
};
var SelfScrollableContainer = class extends SelfGUIObject {
  verticalOrientation;
  layout;
  constructor() {
    super();
    this.verticalOrientation = true;
    this.layout = new SelfGridLayout();
    this.kivyWidget = new SelfScrollView();
    this.setup_object();
  }
  setup_object() {
    this.kivyWidget = new SelfScrollView();
    this.layout = new SelfGridLayout();
    this.kivyWidget.add_widget(this.layout);
  }
  add_widget(selfWidget) {
    try {
      if (this.verticalOrientation) {
        const sizeY = selfWidget.kivyWidget.size_hint_y;
        selfWidget.kivyWidget.size_hint_y = null;
        selfWidget.kivyWidget.height = sizeY * this.kivyWidget.height;
      } else {
        const sizeX = selfWidget.kivyWidget.size_hint_x;
        selfWidget.kivyWidget.size_hint_x = null;
        selfWidget.kivyWidget.width = sizeX * this.kivyWidget.width;
      }
      this.layout.add_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.ADD_WIDGET_ERROR);
    }
    return this;
  }
  get_orientation(_argument) {
    return new SelfString(this.verticalOrientation ? "vertical" : "horizontal");
  }
  set_orientation_clone(argString) {
    this.verticalOrientation = argString.getValue() === "vertical";
    this.setup_object();
    return this;
  }
  remove_widget(selfWidget) {
    try {
      this.layout.remove_widget(selfWidget.kivyWidget);
    } catch {
      throw new SelfException(Messages.REMOVE_WIDGET_ERROR);
    }
    return this;
  }
  clone() {
    const clone = super.clone();
    clone.setup_object();
    clone.kivyWidget.size_hint = this.kivyWidget.size_hint;
    clone.kivyWidget.size = this.kivyWidget.size;
    clone.kivyWidget.pos_hint = this.kivyWidget.pos_hint;
    return clone;
  }
};
var SelfLobby = class _SelfLobby extends SelfObject {
  static lobby = null;
  constructor() {
    const slots = /* @__PURE__ */ new Map();
    slots.set("lobby", new SelfSlot("lobby", void 0));
    slots.set(
      "mixins",
      new SelfSlot("mixins", new SelfObject({ annotation: "mixins", altString: true }))
    );
    slots.set(
      "shell",
      new SelfSlot("shell", new SelfObject({ annotation: "shell", altString: true }))
    );
    slots.set(
      "traits",
      new SelfSlot("traits", new SelfObject({ annotation: "traits", altString: true }))
    );
    const globalsSlots = /* @__PURE__ */ new Map();
    globalsSlots.set("vector", new SelfSlot("vector", new SelfObjectVector()));
    globalsSlots.set(
      "nil",
      new SelfSlot("nil", new SelfObject({ annotation: "nil", altString: true }))
    );
    globalsSlots.set("byteVector", new SelfSlot("byteVector", new SelfByteVector("")));
    globalsSlots.set("string", new SelfSlot("string", new SelfString("", void 0, false)));
    globalsSlots.set(
      "mutableString",
      new SelfSlot("mutableString", new SelfString("", void 0, false))
    );
    globalsSlots.set("container", new SelfSlot("container", new SelfContainer()));
    globalsSlots.set("textInput", new SelfSlot("textInput", new SelfTextInput()));
    globalsSlots.set("button", new SelfSlot("button", new SelfButton()));
    globalsSlots.set("label", new SelfSlot("label", new SelfLabel()));
    globalsSlots.set("canvas", new SelfSlot("canvas", new SelfCanvas(null)));
    globalsSlots.set(
      "scrollableContainer",
      new SelfSlot("scrollableContainer", new SelfScrollableContainer())
    );
    const parentSlots = /* @__PURE__ */ new Map();
    parentSlots.set(
      "defaultBehavior",
      new SelfSlot(
        "defaultBehavior",
        new SelfObject({ annotation: "defaultBehavior", altString: true })
      )
    );
    parentSlots.set(
      "globals",
      new SelfSlot(
        "globals",
        new SelfObject({ slots: globalsSlots, annotation: "globals", altString: true })
      )
    );
    super({ slots, parentSlots });
    slots.get("lobby").value = this;
    this.name = "lobby";
    _SelfLobby.lobby = this;
  }
  toString() {
    let output2 = "SelfObject:{Slots = [";
    for (const key of this.slots.keys()) {
      output2 += key === "lobby" ? "lobby," : `${this.slots.get(key)},`;
    }
    output2 += "], Argument Slots = [";
    for (const key of this.argSlots.keys()) output2 += `${this.argSlots.get(key)},`;
    output2 += "], Parent Slots = [";
    for (const key of this.parentSlots.keys()) output2 += `${this.parentSlots.get(key)},`;
    output2 += `], code={${this.code === null ? "None" : this.code}}`;
    return output2 + "}";
  }
  static getLobby() {
    if (!_SelfLobby.lobby) _SelfLobby.lobby = new _SelfLobby();
    return _SelfLobby.lobby;
  }
  asDict(visited) {
    const result = super.asDict(visited);
    result.alt_string = true;
    return result;
  }
};

// src/self/ast.ts
var Node = class {
  toString() {
    return this.constructor.name;
  }
  verifySyntax() {
  }
};
function str(value) {
  if (value === null || value === void 0) return "None";
  return String(value);
}
function nodeList(values) {
  return "[" + values.map((value) => value.toString()).join(", ") + "]";
}
function stringList(values) {
  return "[" + values.map((value) => `'${value}'`).join(", ") + "]";
}
var CodeNode = class extends Node {
  expressions;
  hasCaret = false;
  containedInBlock = false;
  constructor(expressions) {
    super();
    this.expressions = expressions;
  }
  toString() {
    return `Code: (expression_list=${nodeList(this.expressions)}, has_caret=${this.hasCaret})`;
  }
  interpret(context) {
    while (true) {
      let returnContext = null;
      if (this.containedInBlock) {
        returnContext = context.parentSlots.get("").value;
        while (returnContext.isBlockMethod) {
          returnContext = returnContext.parentSlots.get("").value;
        }
        if (returnContext.hasReturned) {
          throw new SelfException(Messages.ENCLOSING_METHOD_HAS_RETURNED);
        }
      }
      let continueWhile = false;
      let result;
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
      if (result === void 0) {
        result = context;
      }
      result.nonlocalReturnContext = returnContext;
      if (continueWhile) continue;
      if (this.hasCaret && this.containedInBlock) {
        result.setNonlocalReturn(true);
        let ctx = context.parentSlots.get("").value;
        while (ctx.isBlockMethod) {
          ctx = ctx.parentSlots.get("").value;
        }
        result.nonlocalReturnContext = ctx;
      }
      return result;
    }
  }
  verifySyntax() {
    for (const expression of this.expressions) expression.verifySyntax();
  }
  setHasCaret(value) {
    this.hasCaret = value;
  }
  setContainedInBlock(value) {
    this.containedInBlock = value;
  }
};
var ResendNode = class extends Node {
  receiver;
  constructor(receiver) {
    super();
    this.receiver = receiver;
  }
  toString() {
    return `ResendNode: '${this.receiver}'`;
  }
  interpret(_context) {
    return void 0;
  }
};
var UnaryMessageNode = class extends Node {
  expression;
  message;
  constructor(expression, message) {
    super();
    this.expression = expression;
    this.message = message;
  }
  toString() {
    return `UnaryMessage: (expression=${str(this.expression)} message='${this.message}')`;
  }
  interpret(context) {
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
    if (context.slots.has(this.message) || context.parentSlots.has(this.message) || context.argSlots.has(this.message)) {
      return context.passUnaryMessage(this.message);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self").value.passUnaryMessage(this.message);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("").value;
        if (parent.slots.has(this.message) || parent.parentSlots.has(this.message) || parent.argSlots.has(this.message)) {
          return parent.passUnaryMessage(this.message);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("").value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("").value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("").value;
            if (next.slots.has(this.message) || next.parentSlots.has(this.message) || next.argSlots.has(this.message)) {
              return next.passUnaryMessage(this.message);
            }
          }
        }
        return ctx.parentSlots.get("").value.parentSlots.get("self").value.passUnaryMessage(this.message);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }
  verifySyntax() {
    if (this.expression) this.expression.verifySyntax();
  }
};
var BinaryMessageNode = class extends Node {
  expression;
  message;
  argExpression;
  constructor(expression, message, argExpression) {
    super();
    this.expression = expression;
    this.message = message;
    this.argExpression = argExpression;
  }
  toString() {
    return `BinaryMessage: (expression=${str(this.expression)} message='${this.message}' arg_expression='${this.argExpression}')`;
  }
  interpret(context) {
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
    if (context.slots.has(this.message) || context.parentSlots.has(this.message) || context.argSlots.has(this.message)) {
      return context.passBinaryMessage(this.message, interpretedArg);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self").value.passBinaryMessage(this.message, interpretedArg);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("").value;
        if (parent.slots.has(this.message) || parent.parentSlots.has(this.message) || parent.argSlots.has(this.message)) {
          return parent.passBinaryMessage(this.message, interpretedArg);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("").value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("").value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("").value;
            if (next.slots.has(this.message) || next.parentSlots.has(this.message) || next.argSlots.has(this.message)) {
              return next.passBinaryMessage(this.message, interpretedArg);
            }
          }
        }
        return ctx.parentSlots.get("").value.parentSlots.get("self").value.passBinaryMessage(this.message, interpretedArg);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }
  verifySyntax() {
    if (this.expression) this.expression.verifySyntax();
    this.argExpression.verifySyntax();
  }
};
var KeywordMessageNode = class extends Node {
  message;
  expression;
  keywordList;
  valueList;
  constructor(expression, keywordList, valueList) {
    super();
    this.message = keywordList.join("");
    this.expression = expression;
    this.keywordList = keywordList;
    this.valueList = valueList;
  }
  toString() {
    return `KeywordMessage: (expression=${str(this.expression)} keyword_list=${stringList(this.keywordList)} value_list=${nodeList(this.valueList)})`;
  }
  interpret(context) {
    let interpreted;
    if (this.expression && !(this.expression instanceof ResendNode)) {
      interpreted = this.expression.interpret(context);
      if (interpreted.nonlocalReturn) return interpreted;
    }
    const argList = [];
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
    if (context.slots.has(this.message) || context.parentSlots.has(this.message) || context.argSlots.has(this.message)) {
      return context.passKeywordMessage(this.message, argList);
    } else if (context.parentSlots.has("self") && !context.isBlockMethod) {
      return context.parentSlots.get("self").value.passKeywordMessage(this.message, argList);
    } else {
      if (context.parentSlots.has("")) {
        const parent = context.parentSlots.get("").value;
        if (parent.slots.has(this.message) || parent.parentSlots.has(this.message) || parent.argSlots.has(this.message)) {
          return parent.passKeywordMessage(this.message, argList);
        }
        let ctx = context;
        while (!ctx.parentSlots.get("").value.parentSlots.has("self")) {
          ctx = ctx.parentSlots.get("").value;
          if (ctx.parentSlots.has("")) {
            const next = ctx.parentSlots.get("").value;
            if (next.slots.has(this.message) || next.parentSlots.has(this.message) || next.argSlots.has(this.message)) {
              return next.passKeywordMessage(this.message, argList);
            }
          }
        }
        return ctx.parentSlots.get("").value.parentSlots.get("self").value.passKeywordMessage(this.message, argList);
      }
      throw new SelfException(formatMessage(Messages.LOOKUP_ERROR_NO_SLOT, this.message));
    }
  }
  verifySyntax() {
    if (this.expression) this.expression.verifySyntax();
    for (const value of this.valueList) value.verifySyntax();
  }
};
var IntegerNode = class extends Node {
  value;
  constructor(value) {
    super();
    this.value = value;
  }
  toString() {
    return `Integer: ('${String(this.value)}')`;
  }
  interpret(_context) {
    return new SelfInteger(this.value);
  }
  verifySyntax() {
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
        const valid = code < "0".charCodeAt(0) + 10 || code >= "A".charCodeAt(0) && code < "A".charCodeAt(0) + base - 10 || code >= "a".charCodeAt(0) && code < "a".charCodeAt(0) + base - 10;
        if (!valid) throw new SelfParsingError(formatMessage(Messages.INVALID_DIGIT, digit, base));
      }
    }
    const signed = baseText.startsWith("-") ? "-" + digits : digits;
    this.value = Number.parseInt(signed, base);
  }
};
var FloatNode = class extends Node {
  value;
  constructor(value) {
    super();
    this.value = value;
  }
  toString() {
    return `Real: ('${formatFloat(Number(this.value))}')`;
  }
  interpret(_context) {
    return new SelfFloat(this.value);
  }
  verifySyntax() {
    this.value = Number(this.value);
  }
};
var StringNode = class extends Node {
  value;
  constructor(value) {
    super();
    this.value = value;
  }
  toString() {
    return `String: ('${this.value}')`;
  }
  interpret(_context) {
    return new SelfString(this.value);
  }
};
var AnnotatedList = class _AnnotatedList extends Node {
  annotation;
  slotList;
  constructor(annotation, slotList) {
    super();
    this.annotation = annotation.value;
    this.slotList = slotList;
  }
  interpret() {
    throw new Error("AnnotatedList is flattened before interpretation");
  }
  getSlots(annotations) {
    annotations.push(this.annotation);
    const slots = [];
    for (const slot of this.slotList) {
      if (slot instanceof _AnnotatedList) {
        slots.push(...slot.getSlots([...annotations]));
      } else {
        slot.annotations = [...annotations];
        slots.push(slot);
      }
    }
    return slots;
  }
};
var RegularObjectNode = class extends Node {
  objectAnnotation;
  slotList;
  code;
  codeString;
  blockNode;
  allowableArgumentSlotCount = 0;
  constructor(slotListAnnotated = null, code = null, objectAnnotation = null, codeString = null, blockNode = false) {
    super();
    const slotList = [];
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
  toString() {
    return `RegularObject: (annotation='${this.objectAnnotation}' slot-list=${nodeList(this.slotList)} code={${this.code ? this.code.toString() : "None"}})`;
  }
  interpret(context) {
    const interpretedSlotList = /* @__PURE__ */ new Map();
    const interpretedArgSlotList = /* @__PURE__ */ new Map();
    const interpretedParentSlotList = /* @__PURE__ */ new Map();
    for (const slot of this.slotList) {
      const interpretedSlot = slot.interpret(context);
      const slotNode = slot;
      if (slot instanceof ArgumentSlotNode) {
        interpretedArgSlotList.set(slotNode.name, interpretedSlot);
      } else if (slot instanceof ParentSlotNode) {
        interpretedParentSlotList.set(slotNode.name, interpretedSlot);
      } else {
        interpretedSlotList.set(slotNode.name, interpretedSlot);
      }
      if (slot instanceof ParentSlotNode || slot instanceof DataSlotNode) {
        if (slotNode.operator === "<-" || slotNode.operator === null || slotNode.operator === void 0) {
          const slotName = `${slotNode.name}:`;
          const argSlotName = "arg";
          const argSlots = /* @__PURE__ */ new Map();
          argSlots.set(argSlotName, new SelfSlot(argSlotName));
          const code = new KeywordMessageNode(
            null,
            ["_Assignment:", "Value:"],
            [new StringNode(slotNode.name), new UnaryMessageNode(null, argSlotName)]
          );
          const codeString = `| | _Assignment: '${slotNode.name}' Value: ${argSlotName}`;
          interpretedSlotList.set(
            slotName,
            new SelfSlot(slotName, new SelfObject({ argSlots, code, codeString }), false, [
              slotName
            ])
          );
        }
      }
    }
    if (this.blockNode) {
      return this.interpretBlockNode(
        context,
        interpretedSlotList,
        interpretedArgSlotList,
        interpretedParentSlotList
      );
    }
    return new SelfObject({
      slots: interpretedSlotList,
      argSlots: interpretedArgSlotList,
      parentSlots: interpretedParentSlotList,
      code: this.code,
      annotation: this.objectAnnotation,
      codeString: this.codeString
    });
  }
  interpretBlockNode(context, interpretedSlotList, interpretedArgSlotList, interpretedParentSlotList) {
    const parentSlots = /* @__PURE__ */ new Map();
    const slots = /* @__PURE__ */ new Map();
    slots.set("l ", new SelfSlot("l ", context.declaredCtx, true));
    interpretedParentSlotList.set("", new SelfSlot("", context, true));
    try {
      const traitsBlock = SelfLobby.getLobby().slots.get("traits").value.passUnaryMessage("block");
      parentSlots.set("parent", new SelfSlot("parent", traitsBlock));
    } catch {
    }
    if (interpretedArgSlotList.size === 0) {
      const blockMethod = new SelfObject({
        slots: interpretedSlotList,
        argSlots: interpretedArgSlotList,
        parentSlots: interpretedParentSlotList,
        code: this.code,
        codeString: this.codeString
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
        codeString: this.codeString
      });
      blockMethod.isBlockMethod = true;
      slots.set(
        methodName,
        new SelfSlot(methodName, blockMethod, true, [
          "value:",
          ...Array(interpretedArgSlotList.size - 1).fill("With:")
        ])
      );
    }
    return new SelfObject({ slots, parentSlots });
  }
  setAllowableArgumentSlotCount(count) {
    this.allowableArgumentSlotCount = count;
  }
  verifySyntax() {
    if (this.code) this.code.verifySyntax();
    for (const slot of this.slotList) slot.verifySyntax();
    const argumentSlotCount = this.slotList.filter(
      (slot) => slot instanceof ArgumentSlotNode
    ).length;
    if (argumentSlotCount !== this.allowableArgumentSlotCount) {
      throw new SelfParsingError(Messages.INVALID_NUMBER_ARG_SLOTS);
    }
    if (argumentSlotCount !== 0 && this.code === null) {
      throw new SelfParsingError(Messages.EMPTY_OBJECT_WITH_ARG);
    }
  }
};
var BlockNode = class extends Node {
  slotList;
  code;
  codeString;
  constructor(slotList = null, code = null, codeString = null) {
    super();
    this.slotList = slotList ?? [];
    this.code = code ?? new CodeNode([new RegularObjectNode()]);
    this.codeString = `[${codeString ?? ""}]`;
    if (code instanceof CodeNode) code.setContainedInBlock(true);
  }
  toString() {
    return `BlockObject: (slot-list=${nodeList(this.slotList)} code={${this.code.toString()}})`;
  }
  interpret(context) {
    return new RegularObjectNode(this.slotList, this.code, null, this.codeString, true).interpret(
      context
    );
  }
  verifySyntax() {
    for (const slot of this.slotList) slot.verifySyntax();
    this.code.verifySyntax();
  }
};
var DataSlotNode = class extends Node {
  name;
  operator;
  expression;
  annotations;
  constructor(name, operator = null, expression = null, annotations = []) {
    super();
    this.name = name;
    this.operator = operator;
    this.expression = expression;
    this.annotations = [...annotations];
  }
  toString() {
    return `DataSlot: (name='${this.name}' operator='${str(this.operator)}' expression='${str(this.expression)}' annotation='${this.annotations.join("-")}')`;
  }
  interpret(_context) {
    if (!this.expression) {
      let nil = void 0;
      try {
        const lobby = SelfLobby.getLobby();
        const globals = lobby.parentSlots.get("globals").value;
        nil = globals.passUnaryMessage("nil");
      } catch {
      }
      return new SelfSlot(this.name, nil, false, void 0, this.annotations);
    }
    return new SelfSlot(
      this.name,
      this.expression.interpret(_context),
      this.operator === "=",
      void 0,
      this.annotations
    );
  }
  verifySyntax() {
    if (this.expression) this.expression.verifySyntax();
  }
};
var ParentSlotNode = class extends Node {
  name;
  operator;
  expression;
  annotations;
  constructor(name, operator = null, expression = null, annotations = []) {
    super();
    this.name = name;
    this.operator = operator;
    this.expression = expression;
    this.annotations = [...annotations];
  }
  toString() {
    return `ParentSlot: (name='${this.name}' operator='${str(this.operator)}' expression='${str(this.expression)}' annotation='${this.annotations.join("-")}')`;
  }
  interpret(context) {
    if (!this.expression) return new SelfSlot(this.name);
    return new SelfSlot(
      this.name,
      this.expression.interpret(context),
      this.operator === "=",
      void 0,
      this.annotations
    );
  }
  verifySyntax() {
    if (this.expression) this.expression.verifySyntax();
  }
};
var BinarySlotNode = class extends Node {
  name;
  expression;
  annotations;
  constructor(name, expression, argName, annotations = []) {
    super();
    this.name = name;
    this.annotations = [...annotations];
    if (argName) expression.slotList.push(new ArgumentSlotNode(argName));
    this.expression = expression;
  }
  toString() {
    return `BinarySlot: (name='${this.name}' expression='${this.expression}' annotation='${this.annotations.join("-")}')`;
  }
  interpret(context) {
    return new SelfSlot(
      this.name,
      this.expression.interpret(context),
      true,
      void 0,
      this.annotations
    );
  }
  verifySyntax() {
    this.expression.setAllowableArgumentSlotCount(1);
    this.expression.verifySyntax();
  }
};
var KeywordSlotNode = class extends Node {
  annotations;
  argList;
  name;
  object;
  keywordList;
  constructor(keywordList, object, argList = [], annotations = []) {
    super();
    this.annotations = [...annotations];
    this.argList = [...argList];
    this.name = keywordList.join("");
    object.slotList.push(...argList.map((arg) => new ArgumentSlotNode(arg)));
    this.object = object;
    this.keywordList = [...keywordList];
  }
  toString() {
    return `KeywordSlot: (keyword_list=${stringList(this.keywordList)} object=${this.object} annotation='${this.annotations.join("-")}')`;
  }
  interpret(context) {
    return new SelfSlot(
      this.name,
      this.object.interpret(context),
      true,
      this.keywordList,
      this.annotations
    );
  }
  verifySyntax() {
    const seen = /* @__PURE__ */ new Set();
    for (const arg of this.argList) {
      if (seen.has(arg))
        throw new SelfParsingError(formatMessage(Messages.SLOT_ALREADY_DEFINED, arg));
      seen.add(arg);
    }
    this.object.setAllowableArgumentSlotCount(this.keywordList.length);
    this.object.verifySyntax();
  }
};
var ArgumentSlotNode = class extends Node {
  annotations;
  name;
  constructor(name, annotations = []) {
    super();
    this.annotations = [...annotations];
    this.name = name;
  }
  toString() {
    return `ArgumentSlot: (name='${this.name}' annotation='${this.annotations.join("-")}')`;
  }
  interpret(_context) {
    return new SelfSlot(this.name, void 0, false, void 0, this.annotations);
  }
};
function getFirstExpressionIfMethod(objectNode) {
  if (objectNode instanceof RegularObjectNode && objectNode.code && objectNode.code instanceof CodeNode) {
    const expressions = objectNode.code.expressions;
    if (expressions.length !== 1) {
      throw new SelfParsingError(Messages.MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION);
    }
    return expressions[0];
  }
  return objectNode;
}
function formatFloat(value) {
  if (value === Infinity) return "inf";
  if (value === -Infinity) return "-inf";
  if (Number.isNaN(value)) return "nan";
  if (Number.isInteger(value)) return value.toFixed(1);
  return String(value);
}

// src/self/parser.ts
var NORMAL_OPERATORS = "!@#$%&*+~\\/?>,;\\\\";
var ALL_OPERATORS = NORMAL_OPERATORS + "=|-^<";
var Lexer = class {
  source;
  index = 0;
  tokens = [];
  constructor(source) {
    this.source = source;
  }
  tokenize() {
    while (this.index < this.source.length) {
      const character = this.source[this.index];
      if (character === " " || character === "	" || character === "\n" || character === "\r") {
        this.index += 1;
        continue;
      }
      if (character === '"') {
        const end = this.source.indexOf('"', this.index + 1);
        if (end < 0) throw this.syntaxError(character);
        this.index = end + 1;
        continue;
      }
      if (character === "'") {
        this.readString();
        continue;
      }
      if (character === "(") {
        this.single("LPAREN");
        continue;
      }
      if (character === ")") {
        this.single("RPAREN");
        continue;
      }
      if (character === "[") {
        this.single("LBRAC");
        continue;
      }
      if (character === "]") {
        this.single("RBRAC");
        continue;
      }
      if (character === "{") {
        this.single("LCBRAC");
        continue;
      }
      if (character === "}") {
        this.single("RCBRAC");
        continue;
      }
      if (character === "|") {
        if (ALL_OPERATORS.includes(this.source[this.index + 1] ?? "")) this.readOperator();
        else this.single("PIPE");
        continue;
      }
      if (character === ".") {
        this.single("PERIOD");
        continue;
      }
      if (character === "^") {
        if (ALL_OPERATORS.includes(this.source[this.index + 1] ?? "")) this.readOperator();
        else this.single("CARET");
        continue;
      }
      if (character === ":") {
        this.single("COLON");
        continue;
      }
      if (character === "<" && this.source[this.index + 1] === "-" && !ALL_OPERATORS.includes(this.source[this.index + 2] ?? "")) {
        const token = {
          type: "LARROW",
          value: "<-",
          start: this.index,
          end: this.index + 2
        };
        this.tokens.push(token);
        this.index += 2;
        continue;
      }
      const rest = this.source.slice(this.index);
      let match = /^-?\d+[rR][\da-zA-Z]+/.exec(rest);
      if (match) {
        this.pushToken("INTEGER_WITH_BASE", match[0]);
        continue;
      }
      match = /^-?\d+(?:\.\d+)?[eE][+-]?\d+/.exec(rest);
      if (match) {
        this.pushToken("FLOAT", match[0]);
        continue;
      }
      match = /^-?\d+\.\d+/.exec(rest);
      if (match) {
        this.pushToken("DECIMAL", match[0]);
        continue;
      }
      match = /^-?\d+/.exec(rest);
      if (match) {
        this.pushToken("INTEGER", match[0]);
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*\.[a-z_][a-zA-Z0-9_]*:/.exec(rest);
      if (match) {
        const [receiver, message] = match[0].split(".");
        this.tokens.push({
          type: "RESEND_KEYWORD",
          value: [receiver, message],
          start: this.index,
          end: this.index + match[0].length
        });
        this.index += match[0].length;
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*\.[a-z_][a-zA-Z0-9_]*/.exec(rest);
      if (match) {
        const [receiver, message] = match[0].split(".");
        this.tokens.push({
          type: "RESEND_UNARY",
          value: [receiver, message],
          start: this.index,
          end: this.index + match[0].length
        });
        this.index += match[0].length;
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*\.[!@#$%^&*\-+=~/?<>,;|\\]+/.exec(rest);
      if (match) {
        const dot = match[0].indexOf(".");
        this.tokens.push({
          type: "RESEND_BINARY",
          value: [match[0].slice(0, dot), match[0].slice(dot + 1)],
          start: this.index,
          end: this.index + match[0].length
        });
        this.index += match[0].length;
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*\*/.exec(rest);
      if (match) {
        this.pushToken("PARENT_NAME", match[0]);
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*:/.exec(rest);
      if (match) {
        this.pushToken("SMALL_KEYWORD", match[0]);
        continue;
      }
      match = /^[A-Z][a-zA-Z0-9_]*:/.exec(rest);
      if (match) {
        this.pushToken("CAP_KEYWORD", match[0]);
        continue;
      }
      match = /^[a-z_][a-zA-Z0-9_]*/.exec(rest);
      if (match) {
        this.pushToken("IDENTIFIER", match[0]);
        continue;
      }
      if (ALL_OPERATORS.includes(character)) {
        this.readOperator();
        continue;
      }
      throw this.syntaxError(character);
    }
    this.tokens.push({ type: "EOF", value: null, start: this.index, end: this.index });
    return this.tokens;
  }
  single(type) {
    this.tokens.push({
      type,
      value: this.source[this.index],
      start: this.index,
      end: this.index + 1
    });
    this.index += 1;
  }
  pushToken(type, value) {
    this.tokens.push({ type, value, start: this.index, end: this.index + value.length });
    this.index += value.length;
  }
  readOperator() {
    const start = this.index;
    let end = this.index;
    while (end < this.source.length && ALL_OPERATORS.includes(this.source[end])) end += 1;
    const run = this.source.slice(start, end);
    let type;
    if (run === "<-") {
      type = "LARROW";
    } else if (run === "=") {
      type = "EQUAL";
    } else if (run === "|") {
      type = "PIPE";
    } else if (run === "^") {
      type = "CARET";
    } else {
      type = "OPERATOR";
    }
    this.tokens.push({ type, value: run, start, end: start + run.length });
    this.index = start + run.length;
  }
  readString() {
    const start = this.index;
    this.index += 1;
    let value = "";
    let closed = false;
    while (this.index < this.source.length) {
      const character = this.source[this.index];
      if (character === "'") {
        this.index += 1;
        closed = true;
        break;
      }
      if (character === "\\") {
        const next = this.source[this.index + 1];
        if (next === void 0) throw this.syntaxError("\\");
        if (next === "d" || next === "o") {
          const digits = this.source.slice(this.index + 2, this.index + 5);
          if (!/^\d{3}$/.test(digits)) throw this.syntaxError(character);
          this.index += 5;
          value += this.decodeEscape(next + digits);
          continue;
        }
        if (next === "x") {
          const digits = this.source.slice(this.index + 2, this.index + 4);
          if (!/^[0-9a-fA-F]{2}$/.test(digits)) throw this.syntaxError(character);
          this.index += 4;
          value += this.decodeEscape(next + digits);
          continue;
        }
        if (`tbnfrva0\\'"?`.includes(next)) {
          this.index += 2;
          value += this.decodeEscape(next);
          continue;
        }
        throw this.syntaxError(next);
      }
      value += character;
      this.index += 1;
    }
    if (!closed) throw this.syntaxError("'");
    this.tokens.push({ type: "STRING", value, start, end: this.index });
  }
  decodeEscape(escape) {
    const first = escape[0];
    if (first === "d") {
      const value = Number.parseInt(escape.slice(1), 10);
      if (value > 255)
        throw new SelfParsingError(formatMessage(Messages.INVALID_ESCAPE_CHARACTER, "\\" + escape));
      return String.fromCharCode(value);
    }
    if (first === "o") {
      const value = Number.parseInt(escape.slice(1), 8);
      if (value > 255)
        throw new SelfParsingError(formatMessage(Messages.INVALID_ESCAPE_CHARACTER, "\\" + escape));
      return String.fromCharCode(value);
    }
    if (first === "x") {
      return String.fromCharCode(Number.parseInt(escape.slice(1), 16));
    }
    const map = {
      t: "	",
      b: "\b",
      n: "\n",
      f: "\f",
      r: "\r",
      v: "\v",
      a: "\x07",
      "0": "\0",
      "\\": "\\",
      "'": "'",
      '"': '"',
      "?": "?"
    };
    return map[first] ?? first;
  }
  syntaxError(character) {
    return new SelfParsingError(
      formatMessage(Messages.SYNTAX_ERROR_AT_TOKEN, character === null ? "None" : character)
    );
  }
};
var Parser = class {
  tokens = [];
  index = 0;
  source = "";
  parse(source) {
    this.source = source;
    this.tokens = new Lexer(source).tokenize();
    this.index = 0;
    const code = this.parseCode(/* @__PURE__ */ new Set(["EOF"]));
    if (this.peek().type !== "EOF") {
      throw this.errorAt(this.peek());
    }
    code.verifySyntax();
    return code;
  }
  peek(offset = 0) {
    return this.tokens[Math.min(this.index + offset, this.tokens.length - 1)];
  }
  advance() {
    const token = this.peek();
    this.index += 1;
    return token;
  }
  expect(type) {
    const token = this.peek();
    if (token.type !== type) throw this.errorAt(token);
    this.index += 1;
    return token;
  }
  errorAt(token) {
    const value = token.type === "EOF" ? null : token.value;
    return new SelfParsingError(
      formatMessage(Messages.SYNTAX_ERROR_AT_TOKEN, value === null ? "None" : value)
    );
  }
  parseCode(terminators) {
    const expressions = [];
    let hasCaret = false;
    while (true) {
      if (this.peek().type === "CARET") {
        hasCaret = true;
        this.advance();
      }
      if (terminators.has(this.peek().type) || this.peek().type === "EOF") {
        if (expressions.length === 0) throw this.errorAt(this.peek());
        break;
      }
      const expression = this.parseExpression();
      expressions.push(getFirstExpressionIfMethod(expression));
      if (this.peek().type === "PERIOD") {
        this.advance();
        if (terminators.has(this.peek().type) || this.peek().type === "EOF") break;
        continue;
      }
      break;
    }
    const code = new CodeNode(expressions);
    code.setHasCaret(hasCaret);
    return code;
  }
  parseExpression() {
    let expression = this.parseUnary();
    expression = this.parseOperatorChain(expression);
    while (this.peek().type === "EQUAL" || this.peek().type === "LARROW") {
      const operator = this.advance().value;
      let right = this.parseUnary();
      right = this.parseOperatorChain(right);
      expression = new BinaryMessageNode(expression, operator, right);
    }
    while (this.peek().type === "SMALL_KEYWORD") {
      expression = this.parseKeywordMessage(expression);
    }
    return expression;
  }
  parseOperatorChain(expression) {
    let current = expression;
    while (this.peek().type === "OPERATOR") {
      const operator = this.advance().value;
      const right = this.parseUnary();
      current = new BinaryMessageNode(current, operator, right);
    }
    return current;
  }
  parseUnary() {
    let expression = this.parsePrimary();
    while (this.peek().type === "IDENTIFIER") {
      expression = new UnaryMessageNode(expression, this.advance().value);
    }
    return expression;
  }
  parsePrimary() {
    const token = this.peek();
    switch (token.type) {
      case "INTEGER":
      case "INTEGER_WITH_BASE":
        this.advance();
        return new IntegerNode(token.value);
      case "DECIMAL":
      case "FLOAT":
        this.advance();
        return new FloatNode(token.value);
      case "STRING":
        this.advance();
        return new StringNode(token.value);
      case "LPAREN":
        return this.parseParenthesized();
      case "LBRAC":
        return this.parseBlock();
      case "SMALL_KEYWORD":
        return this.parseKeywordMessage(null);
      case "RESEND_UNARY": {
        this.advance();
        return new UnaryMessageNode(new ResendNode(token.value[0]), token.value[1]);
      }
      case "RESEND_BINARY": {
        this.advance();
        return new BinaryMessageNode(
          new ResendNode(token.value[0]),
          token.value[1],
          this.parseUnary()
        );
      }
      case "RESEND_KEYWORD": {
        this.advance();
        return this.parseResendKeyword(token.value[0], token.value[1]);
      }
      case "OPERATOR":
      case "EQUAL":
      case "LARROW": {
        this.advance();
        return new BinaryMessageNode(null, token.value, this.parseUnary());
      }
      case "IDENTIFIER":
        this.advance();
        return new UnaryMessageNode(null, token.value);
      default:
        throw this.errorAt(token);
    }
  }
  parseKeywordMessage(receiver) {
    const keywords = [];
    const values = [];
    const first = this.expect("SMALL_KEYWORD");
    keywords.push(first.value);
    values.push(this.parseExpression());
    while (this.peek().type === "CAP_KEYWORD") {
      keywords.push(this.advance().value);
      values.push(this.parseExpression());
    }
    return new KeywordMessageNode(receiver, keywords, values);
  }
  parseResendKeyword(receiver, firstKeyword) {
    const keywords = [firstKeyword];
    const values = [this.parseExpression()];
    while (this.peek().type === "CAP_KEYWORD") {
      keywords.push(this.advance().value);
      values.push(this.parseExpression());
    }
    return new KeywordMessageNode(new ResendNode(receiver), keywords, values);
  }
  parseParenthesized() {
    this.expect("LPAREN");
    if (this.peek().type === "RPAREN") {
      this.advance();
      return new RegularObjectNode();
    }
    if (this.peek().type === "PIPE") {
      return this.parseObjectAfterPipe();
    }
    const expression = this.parseExpression();
    this.expect("RPAREN");
    return expression;
  }
  parseObjectAfterPipe() {
    const pipeStart = this.peek().start;
    this.expect("PIPE");
    let annotation = null;
    if (this.peek().type === "LCBRAC" && this.peek(1).type === "RCBRAC" && this.peek(2).type === "EQUAL") {
      this.advance();
      this.advance();
      this.advance();
      const stringToken = this.expect("STRING");
      annotation = new StringNode(stringToken.value);
      if (this.peek().type === "PERIOD") this.advance();
    }
    const slots = this.parseSlotList("PIPE");
    this.expect("PIPE");
    if (this.peek().type === "RPAREN") {
      this.advance();
      return new RegularObjectNode(slots, null, annotation);
    }
    const codeStart = this.peek().start;
    const code = this.parseCode(/* @__PURE__ */ new Set(["RPAREN"]));
    const close = this.expect("RPAREN");
    const codeString = this.source.slice(pipeStart, close.start);
    void codeStart;
    return new RegularObjectNode(slots, code, annotation, codeString);
  }
  parseSlotList(terminator) {
    const slots = [];
    while (this.peek().type !== terminator) {
      if (this.peek().type === "EOF") throw this.errorAt(this.peek());
      if (this.peek().type === "LCBRAC") {
        slots.push(this.parseAnnotatedList());
        if (this.peek().type === "PERIOD") this.advance();
        continue;
      }
      slots.push(this.parseSlot());
      if (this.peek().type === "PERIOD") {
        this.advance();
        continue;
      }
      if (this.peek().type === terminator || this.peek().type === "LCBRAC") continue;
      throw this.errorAt(this.peek());
    }
    return slots;
  }
  parseAnnotatedList() {
    this.expect("LCBRAC");
    const annotation = new StringNode(this.expect("STRING").value);
    const slots = this.parseSlotList("RCBRAC");
    this.expect("RCBRAC");
    return new AnnotatedList(annotation, slots);
  }
  parseSlot() {
    const token = this.peek();
    if (token.type === "COLON") {
      this.advance();
      return new ArgumentSlotNode(this.expect("IDENTIFIER").value);
    }
    if (token.type === "OPERATOR" || token.type === "LARROW" || token.type === "EQUAL") {
      this.advance();
      let argName;
      if (this.peek().type === "IDENTIFIER" && this.peek(1).type === "EQUAL") {
        argName = this.advance().value;
      }
      this.expect("EQUAL");
      const object = this.parseRegularObject();
      return new BinarySlotNode(token.value, object, argName);
    }
    if (token.type === "SMALL_KEYWORD") {
      this.advance();
      const keywordList = [token.value];
      const argList = [];
      while (this.peek().type === "IDENTIFIER" || this.peek().type === "CAP_KEYWORD") {
        if (this.peek().type === "IDENTIFIER") {
          argList.push(this.advance().value);
        } else {
          keywordList.push(this.advance().value);
        }
      }
      this.expect("EQUAL");
      const object = this.parseRegularObject();
      return new KeywordSlotNode(keywordList, object, argList);
    }
    if (token.type === "IDENTIFIER" || token.type === "PARENT_NAME") {
      this.advance();
      const isParent = token.type === "PARENT_NAME";
      const name = isParent ? token.value.slice(0, -1) : token.value;
      let operator = null;
      let expression = null;
      if (this.peek().type === "LARROW" || this.peek().type === "EQUAL") {
        operator = this.advance().value;
        expression = this.parseExpression();
      }
      return isParent ? new ParentSlotNode(name, operator, expression) : new DataSlotNode(name, operator, expression);
    }
    throw this.errorAt(token);
  }
  parseRegularObject() {
    this.expect("LPAREN");
    if (this.peek().type === "RPAREN") {
      this.advance();
      return new RegularObjectNode();
    }
    if (this.peek().type === "PIPE") {
      return this.parseObjectAfterPipe();
    }
    throw this.errorAt(this.peek());
  }
  parseBlock() {
    const start = this.expect("LBRAC").end;
    if (this.peek().type === "RBRAC") {
      this.advance();
      return new BlockNode();
    }
    if (this.peek().type === "PIPE") {
      this.advance();
      const slots = this.parseSlotList("PIPE");
      this.expect("PIPE");
      if (this.peek().type === "RBRAC") {
        this.advance();
        return new BlockNode(slots);
      }
      const code2 = this.parseCode(/* @__PURE__ */ new Set(["RBRAC"]));
      const close2 = this.expect("RBRAC");
      return new BlockNode(slots, code2, this.source.slice(start, close2.start));
    }
    const code = this.parseCode(/* @__PURE__ */ new Set(["RBRAC"]));
    const close = this.expect("RBRAC");
    return new BlockNode(null, code, this.source.slice(start, close.start));
  }
};

// src/self/runtime.ts
var parseSource = null;
var makeInterpreter = null;
function setRuntime(parser, interpreter) {
  parseSource = parser;
  makeInterpreter = interpreter;
}
function parse(source) {
  if (!parseSource) throw new Error("Self parser is not initialized");
  return parseSource(source);
}
function createInterpreter(lobby) {
  if (!makeInterpreter) throw new Error("Self interpreter is not initialized");
  return makeInterpreter(lobby);
}

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\block.self
var block_default = ` '30.17.0'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         block = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules block.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: InitializeToExpression: (\\'30.17.0\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.17.0'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'blockTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         block = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'block' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits block.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         allTimes = ( |\r
            | \r
            timingResults copy runBlock: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: report an error if I evaluate to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         assert = ( |\r
            | \r
            assert: '').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: report an error if I evaluate to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         assert: message = ( |\r
            | \r
            value ifFalse: [ | vmm |\r
                vmm: (reflect: self) valueSlot contents.\r
                error: \r
                'assertion failed: ',\r
                message,\r
                (message isEmpty ifTrue: '' False: ': '), \r
                vmm file, ': ', vmm line printString, ' ',\r
                '[ ', vmm source, ' ] ' .\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: turn VM Compiler profiling on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compilerProfile = ( |\r
             r.\r
            | \r
            compilerProfiling on.\r
            r: value.\r
            compilerProfiling off.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countLookupMisses = ( |\r
             a <- 0.\r
             b <- 0.\r
             c <- 0.\r
             r.\r
            | \r
              a: _NumberOfFastLookupMisses.\r
              b: _NumberOfICMisses.\r
              c: _NumberOfMegamorphicPICMisses.\r
              r: value.\r
              ('Misses with fast lookup cache function:', (\r
                _NumberOfFastLookupMisses - a) printString ) printLine.\r
              ('Number of inline cache misses:', (\r
                _NumberOfICMisses - b) printString ) printLine.\r
              ('Number of PIC misses because of megamorphism:', (\r
                _NumberOfMegamorphicPICMisses - c) printString ) printLine.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: count sends during exeuction of receiver and display results\r
for meaningful results, code must have been compiled with\r
_GenerateCountCode: true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countSends = ( |\r
             count.\r
             cs.\r
             r.\r
            | \r
            count: callCount copyCurrent.\r
            "call _CountSends prim directly to make result more accurate"\r
            cs: _CountSends: true.    \r
            r: value.\r
            _CountSends: false.\r
            count: callCount copyCurrent - count.\r
            count callPrintString print.\r
            count missPrintString print.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed cpu time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cpuTime = ( |\r
             t.\r
            | \r
            t: times cpu.\r
            value.\r
            times cpu - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: if the block\\'s argument is evaluated, exit the block, returning nil\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         exit = ( |\r
            | value: [ ^ nil ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as exit, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         exitValue = ( |\r
            | value: [ | :x | ^ x ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: feedbackMediation\\x7fComment: receiver block takes one argument, which when evaluated aborts\r
         the feedback mediation\\x7fModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         feedbackMediateCPU: frac Increase: iblock Decrease: dblock ResetEvery: t = ( |\r
            | \r
            process this startTiming.\r
            value: [ process this stopTiming. ^ self ].\r
            process this cpuUse\r
              compare: frac IfLess: iblock Equal: [] Greater: dblock.\r
            process this stopTiming.\r
            process this totalTime > t ifTrue: [ process this resetTiming ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatProfile = ( |\r
            | \r
            p: getProfile.\r
            p printFlat.\r
            p reset.       \r
            p blockResult).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: The obvious implementation of fork, namely:\r
  (message copy receiver: self Selector: \\'value\\') fork resume\r
is not provided, because Self 4.0 does not support non-LIFO blocks.\r
This means that if you were to use this method, the resulting process\r
might die at some later time when it tried to access a variable in\r
the enclosing method (or an enclosing block), if that method had\r
returned.\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fork = ( |\r
            | \r
            error: 'fork on blocks not supported in Self because non-LIFO block do not work.\r
            Use fork in traits message instead.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: low-level profile for VM debugging\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fprof = ( |\r
             count1.\r
             count2.\r
             r.\r
             t.\r
            | \r
            profiling methodCalls counting\r
                ifTrue: [ count1: callCount copyCurrent ].\r
            flatProfiling reset.\r
            flatProfiling on.\r
            t: times cpu.\r
            r: value.\r
            t: times cpu - t.\r
            flatProfiling off.\r
            profiling methodCalls counting\r
                ifTrue: [ count2: callCount copyCurrent ].\r
            ('\\nTotal CPU time: ', (t / 1000.0) printString, 's\\n') print.\r
            flatProfiling print: 20.\r
            profiling methodCalls counting ifTrue: [ | count |\r
                count: count2 - count1.\r
                count callPrintString printLine. ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver (a block) forever\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loop = ( |\r
            | value. _Restart).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: infinite loop with restart block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopContinue = ( |\r
            | \r
            [\r
              [ | :exit |\r
                value: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the block until value is sent to\r
	 its argument; then exit and return nil\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExit = ( |\r
            | [ value: [ ^ nil ] ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExit, \r
plus a second arg block that causes the loop body to restart\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitContinue = ( |\r
            | \r
            [ [ | :exit | \r
                value: [ ^ nil ] With: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExit, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitValue = ( |\r
            | [ value: [ | :x | ^ x ] ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExitContinue, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitValueContinue = ( |\r
            | \r
            [ [ | :exit | \r
                value: [ | :x | ^ x ] With: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: invoke protectBlock if receiver block nlr\\'s\r
\r
 Dec/04:\r
if receiver block returns V, onNonLocalReturn\r
returns the result of [protectBlock value: V].\r
-- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onNonLocalReturn: protectBlock = ( |\r
            | \r
            onNonLocalReturn: protectBlock IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: invoke protectBlock if receiver block nlr\\'s\r
\r
 Dec/04:\r
if receiver block returns V, onNonLocalReturn\r
returns the result of [protectBlock value: V].\r
-- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onNonLocalReturn: protectBlock IfFail: fb = ( |\r
            | \r
            _OnNonLocalReturn: protectBlock IfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: always invoke cleanUpBlock after running receiver block;\r
return result of receiver block as result of onReturn\r
Dec/04: This behaviour is unexpectedly different from \r
that of \\"onNonLocalReturn:\\". We are leaving it unchanged\r
for the sake of compatibility. -- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onReturn: cleanUpBlock = ( |\r
            | \r
            onReturn: cleanUpBlock IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: always invoke cleanUpBlock after running receiver block;\r
return result of receiver block as result of onReturn\r
Dec/04: Behaviour is unexpectedly different from \r
that of \\"onNonLocalReturn:IfFail:\\". We are leaving it unchanged\r
for the sake of compatibility. -- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onReturn: cleanUpBlock IfFail: fb = ( |\r
             r.\r
            | \r
            r: onNonLocalReturn: [|:v| cleanUpBlock value: v. v] \r
                         IfFail: [|:e| ^ fb value: e].\r
            cleanUpBlock value: r.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oprof = ( |\r
            | oprof: 0.02).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: low-level -- for VM debugging only; use profile instead\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oprof: cutoff = ( |\r
             r.\r
             t.\r
            | \r
            profiling reset.\r
            profiling on.\r
            t: times cpu.\r
            r: value.\r
            t: times cpu - t.\r
            profiling off.\r
            ('\\nTotal CPU time: ', (t / 1000.0) printString, 's\\n') print.\r
            profiling print: cutoff.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         profile = ( |\r
            | \r
            profile: 0.2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: profile execution of this block using the source level profiler\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         profile: cutoff = ( |\r
             p.\r
            | \r
            p: getProfile.\r
            p printCutoff: cutoff.\r
            p reset.\r
            p blockResult).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed real time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         realTime = ( |\r
             t.\r
            | \r
            t: times real.\r
            value.\r
            times real - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed system time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         systemTime = ( |\r
             t.\r
            | \r
            t: times system.\r
            value.\r
            times system - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         time = ( |\r
            | cpuTime).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         timingResults = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits block timingResults.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         cpuTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         realTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runBlock: aBlock = ( |\r
            | \r
            userTime: [\r
            systemTime: [\r
            realTime: [\r
            cpuTime: [\r
              aBlock value\r
            ]    cpuTime\r
            ]   realTime\r
            ] systemTime\r
            ]   userTime.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         systemTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         userTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: turn tracing on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         trace = ( |\r
             r.\r
            | \r
            _Trace: true.\r
            r: value.\r
            _Trace: false.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         twiceWithInlineCacheFlushingBetween = ( |\r
            | \r
            _Interpret ifTrue: self False: [\r
              value.\r
              _FlushInlineCache.\r
              value\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until b evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         untilFalse: b = ( |\r
            | untilTrue: [ b value not ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until b evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         untilTrue: b = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            [ value.  b value ifTrue: [ ^ nil ]. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: user time (msec) during execution of the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         userTime = ( |\r
             t.\r
            | \r
            t: times user.\r
            value.\r
            times user - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: error handling\\x7fComment: catches the case that a block was given too few args\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value = ( |\r
            | error: 'block expects more arguments').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: turn VM profiling on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         vmProfile = ( |\r
             r.\r
            | \r
            vmProfiling on.\r
            r: value.\r
            vmProfiling off.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver until it evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileFalse = ( |\r
            | whileFalse: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until receiver evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileFalse: b = ( |\r
            | \r
            [ value ifTrue: [ ^ nil ].  b value. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver until it evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileTrue = ( |\r
            | whileTrue: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until receiver evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileTrue: b = ( |\r
            | [ value ifFalse: [ ^ nil ].  b value. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withCompiler: compiler = ( |\r
             c.\r
             l.\r
             r.\r
            | \r
            c: _Compilers. l: _RecompileLimits.\r
\r
            _Compilers: (vector copySize: 1 FillingWith: compiler)\r
                Limits: vector copy\r
                IfFail: [warning: 'could not set compiler'. ^ value].\r
            r: value.\r
            _Compilers: c Limits: l.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withoutLRUSweeps = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            f: _UseLRUInterrupts: false.\r
            r: value.\r
            _UseLRUInterrupts: f.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withoutPrintingScavenges = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f1.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            f: _PrintScavenge: false.\r
            f1: _PrintGC: false.\r
            r: value.\r
            _PrintScavenge: f.\r
            _PrintGC: f1.\r
            r).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'blockTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules block postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\boolean.self
var boolean_default = ` 'Sun-$Revision: 30.8 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: if b is a block, && skips evaluation of b (short-circuit) and\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && b = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: xor\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: b IfLess: lb Equal: eb Greater: gb = ( |\r
            | b ifFalse: eb True: lb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b1 False: b2 = ( |\r
            | \r
            b2 value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         not = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         boolean = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits boolean.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'boolean' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: or\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         boolean = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules boolean.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         myComment <- 'Init must have already created true and false from systemObjects'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.8 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: and\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: xor\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ b = ( |\r
            | b value not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: b IfLess: lb Equal: eb Greater: gb = ( |\r
            | b ifTrue: eb False: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b1 False: b2 = ( |\r
            | \r
            b1 value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         not = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'boolean' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: if b is a block, || skips evaluation of b (short-circuit) or\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || b = ( |\r
            | true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         = b = ( |\r
            | == b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifFalse: b = ( |\r
            | ifTrue: nil False: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifFalse: b1 True: b2 = ( |\r
            | ifTrue: b2  False: b1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b = ( |\r
            | ifTrue: b   False: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedOddball' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules boolean postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\bootstrap.self
var bootstrap_default = "globals _AddSlots: (| bootstrap = (). modules = (|init=(|copy = ()|)|)|).\r\nglobals _AddSlots: (| true = 1 _IntEQ: 1. false = 0 _IntEQ: 1.|).\r\nglobals _AddSlots: (|raiseError = ()|).\r\n\r\nglobals modules _AddSlots: (|\r\n  boolean=(|postFileIn=(| | 'postFileIn')|).\r\n  block=(|postFileIn=(| | 'postFileIn')|).\r\n  nil=(|postFileIn=(| | 'postFileIn')|).\r\n  rootTraits=(|postFileIn=(| | 'postFileIn')|).\r\n  collector=(|postFileIn=(| | 'postFileIn')|).\r\n  collection=(|postFileIn=(| | 'postFileIn')|).\r\n  smallInt=(|postFileIn=(| | 'postFileIn')|).\r\n  integer=(|postFileIn=(| | 'postFileIn')|).\r\n  integerIteration=(|postFileIn=(| | 'postFileIn')|).\r\n  float=(|postFileIn=(| | 'postFileIn')|).\r\n  number=(|postFileIn=(| | 'postFileIn')|).\r\n  vector=(|postFileIn=(| | 'postFileIn')|).\r\n  indexable=(|postFileIn=(| | 'postFileIn')|).\r\n  defaultBehavior=(|postFileIn=(| | 'postFileIn')|).\r\n  string=(|p* = lobby. postFileIn=(| | 'postFileIn')|).\r\n  setAndDictionary=(|postFileIn=(| | 'postFileIn'). parent* = lobby|).\r\n  |).\r\n\r\ntraits _AddSlots: (|\r\n  block = ().\r\n  orderedOddball=(|parent* = lobby. value=(| | self)|).\r\n  clonable = (|parent* = lobby|).\r\n  vector = ().\r\n  byteVector = ().\r\n  canonicalString = ().\r\n  mutableString = ().\r\n  |).\r\n\r\nbootstrap _AddSlots: (|addSlotsTo: destObj From: object = (| | destObj _AddSlots: object) |).\r\nbootstrap _AddSlots: (|remove: slotName From: object = (| | object _RemoveSlot: slotName IfFail: [|:a. :b| object]) |).\r\nbootstrap _AddSlots: (|define: destObj ToBe: object = (| | destObj _Define: object) |).\r\nbootstrap _AddSlots: (|stub = (|parent* = lobby|)|).\r\nbootstrap stub _AddSlots: (| -> n = (| | followThrough: n IfNeedToMakeObject: [|:x| x makeObject] )|).\r\nbootstrap stub _AddSlots: (| name <- ''. object <- lobby|).\r\n\r\nvector _AddSlots: (|parent* = traits vector|).\r\nbyteVector _AddSlots: (|parent* = traits byteVector|).\r\nstring _AddSlots: (|parent* = traits canonicalString|).\r\nmutableString _AddSlots: (|parent* = traits mutableString|).\r\n\r\nbootstrap stub _AddSlots: (| followThrough: n IfNeedToMakeObject: b = \r\n  (|r| \r\n    r: bootstrap stub _Clone.\r\n    r name: n.\r\n    \r\n    n _IsStringIfFalse: [^object].\r\n    r object: object _GetSlot: n.\r\n    r\r\n    )\r\n  |).\r\n  \r\nbootstrap _AddSlots: (| setObjectAnnotationOf: object From: objWAnno = (| | object) |).\r\nbootstrap _AddSlots: (| read: name From: dir = (| | 1) |).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\collection.self
var collection_default = ` '30.27.1'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Used only for collections.\r
See printStringSize:Depth: in traits collection\r
-- dmu\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringSize: s Depth: d = ( |\r
            | printStringSize: s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         collection = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules collection.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         myComment <- 'A minimalist collection subsystem.  dmu 2/90'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: InitializeToExpression: (\\'30.27.1\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.27.1'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collection = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits collection.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: concatenating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , c = ( |\r
            | \r
            "Returns the concatenation of this collection with c,\r
             a collection like the receiver consisting of all the\r
             elements of the receiver followed by all the elements of\r
             the argument collection. If the argument is an unordered\r
             collection such as a set, its arguments are appended in\r
             enumeration order. If the receiver is unordered, then\r
             the result is also unordered. Consider using & and\r
             flatXXX when concatenating more than 50 collections;\r
             see collector.self for details."\r
\r
            (copyRemoveAll addAll: self) addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < c = ( |\r
            | \r
            == c  ifTrue:  [^ false ].\r
            with: c Do: [|:e1. :e2|  e1 = e2 ifFalse: [^ e1 < e2]].\r
            size < c size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = c = ( |\r
            | \r
            == c ifTrue:  [^ true ].\r
            c equalsCollection: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | at: k Put: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ |:v. :k| add: v WithKey: k ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         allSatisfy: b = ( |\r
            | \r
            noneSatisfy: [|:v. :k| (b value: v With: k) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         anySatisfy: b = ( |\r
            | \r
            (noneSatisfy: b) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         areKeysOrdered = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | \r
            byteVector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | \r
            list copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | \r
            mutableString copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | asByteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( |\r
            | \r
            vector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ascendingOrder = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> 'ascendingOrder' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits collection ascendingOrder.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'ascendingOrder' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         element: e1 Precedes: e2 = ( |\r
            | e1 < e2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k = ( |\r
            | at: k\r
            IfAbsent: [ error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         buildStringWith: block = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 str.\r
                } \r
            | \r
            "build string element-by-element using a client-supplied\r
             block with args:\r
                1. current element\r
                2. current key\r
                3. collector for string constructed so far"\r
\r
            str: collectionName & leftBracket.\r
            doFirst: [ | :e. :k |\r
                str: str & (block value: e With: k With: str) ]\r
              MiddleLast: [ | :e. :k. |\r
                str: str & separator & (block value: e With: k With: str) ]\r
              IfEmpty: [].\r
            str & rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = ( |\r
            | \r
            "Return a name for this type of collection.\r
             In order for storeStringIfFail: to work (used for filing out),\r
             this name needs to be the same as the name of the prototype.\r
             --dmu 4/93.\r
             NB: the constraint may (!) no longer be required, Ole 2/94."\r
            error: 'child should implement ',\r
                   '(see method comment in traits collection)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         comment1 = ( |\r
            | \r
            'Objects that print should understand the four messages printString,\r
            printStringSize:, printStringDepth:, and printStringSize:Depth:.\r
            Children of traits collection may simply implement \r
            printStringSize:Depth: and inherit reasonable behavior from here.\r
\r
            To get the UI to print an object, its prototype (not traits) should\r
            be annotated with isComplete = true.\r
            See nameSize: in traits mirror to understand how this works.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         comment2 = ( |\r
            | \r
            'Any ordered collection can be copySorted (via heapsort).\r
\r
            The sort methods supplied here return a collection of the same\r
            type as the receiver. If the receiver is an unordered collection\r
            such as a set, the result will also be unordered, which is not\r
            very useful. Typically, one uses "mySet asVector sort" in this\r
            situation.\r
\r
            Note:  Heapsort is known as an "unstable" sort. That is, if you\r
            sorted a collection of addressBookEntry objects first by name,\r
            and then state, the second sort would not preserve the by-name\r
            ordering within each state. For these situations, it is best\r
            to convert the collection into a vector or sequence and sort\r
            that, since indexable collections are sorted using mergeSort,\r
            which is a stable sort.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: c IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
             == c ifTrue: [ ^ eb value ]. "optimization"\r
            with: c Do: [ |:v1. :v2|\r
                v1 = v2 ifFalse: [ ^ v1 < v2 ifTrue: lb False: gb ].\r
            ].\r
            size compare: c size IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         continued = ' ...}'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( |\r
            | copyRemoveAll addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFilteredBy: eb = ( |\r
            | filterBy: eb Into: copyRemoveAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMappedBy: eb = ( |\r
            | copy mapBy: eb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySort = ( |\r
            | \r
            copySortBy: ascendingOrder).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: cmp = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 result.\r
                } \r
            | \r
            result: copyRemoveAll.\r
            sortedBy: cmp Do: [| :el | result add: el].\r
            result).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBySelector: sel = ( |\r
            | \r
            copySortBy: (| sel. element: a Precedes: b = (| | (sel sendTo: a) < (sel sendTo: b)) |) sel: sel).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countHowMany: testBlock = ( |\r
             r <- 0.\r
            | \r
            "count how many items make testBlock evaluate to true"\r
            do: [|:e. :i| (testBlock value: e With: i) ifTrue: [r: r succ]].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         defaultPrintSize = 400.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: traits collection descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            'Return the value at the given key. Evaluate the block\r
             b if there is no value associated with the given key.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | 'Insert the given value at the given key.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | 'Return a copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | 'Return an empty copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | \r
            'Evaluate the given block for each element. The first\r
             argument passed to the block is the key, the second is\r
             the value. If desired, doFirst:MiddleLast:IfEmpty: can\r
             be implemented instead of do:.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         prototype = ( |\r
            | \r
            'Return the prototype for this collection.\r
             This is used for filing out (via storeStringIfFail:)\r
             and for printing out the names of collections.\r
             --dmu 4/93').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | doFirst: b MiddleLast: b IfEmpty: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fComment: Like do: but runs the inBetweenBlk between each pair of elements, \r
passing in previous value, next value, previous key, next key -- Adam, 11/03\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: elementBlk SeparatedBy: inBetweenBlk = ( |\r
             prevElement.\r
             prevKey.\r
            | \r
            doFirst:    [ |:e. :k| \r
                          prevElement: e.\r
                          prevKey:     k.\r
                          elementBlk value: e With: k\r
            ]\r
            MiddleLast: [|:v. :k|  inBetweenBlk value: prevElement With: v With: prevKey With: k.\r
                                   elementBlk value: v With: k\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst = ( |\r
            | \r
            doFirst: f Middle: m Last: lst IfEmpty: [error: 'empty']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst IfEmpty: e = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                }  {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 pk.\r
                }  {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 pv.\r
                } \r
            | \r
            do: [|:v. :k|\r
                0 = i ifTrue: [ i: 1 ] False: [\r
                    ( 1 = i ifTrue: [i: 2.  f  ] False: [ m ] )\r
                      value: pv With: pk.\r
                ].\r
                pv: v.  pk: k.\r
            ].\r
            0 = i ifTrue: [^ e value].\r
            (1 = i ifTrue: [f] False: [lst]) value: pv With: pk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f MiddleLast: ml = ( |\r
            | \r
            doFirst: f Middle: ml Last: ml IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f MiddleLast: ml IfEmpty: e = ( |\r
            | \r
            doFirst: f Middle: ml Last: ml IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstLast: fl Middle: m = ( |\r
            | \r
            doFirst: fl Middle: m Last: fl IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstLast: fl Middle: m IfEmpty: e = ( |\r
            | \r
            doFirst: fl Middle: m Last: fl IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstMiddle: fm Last: lst = ( |\r
            | \r
            doFirst: fm Middle: fm Last: lst IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstMiddle: fm Last: lst IfEmpty: e = ( |\r
            | \r
            doFirst: fm Middle: fm Last: lst IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dotProduct: aCollection = ( |\r
             sum <- 0.\r
            | \r
            with: aCollection Do: [|:a. :b| sum: sum + (a * b)].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsCollection: c = ( |\r
            | \r
            size = c size  ifFalse: [^ false].\r
            with: c Do: [|:e1. :e2|  e1 = e2 ifFalse: [^ false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         filterBy: eb Into: c = ( |\r
            | \r
            do: [|:v. :k| (eb value: v With: k) ifTrue: [c add: v WithKey: k]].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Evaluate eb for each element and index.\r
If true is returned, evaluate fb with the element and index,\r
and return the result. If no element returns true,\r
do nothing.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb = ( |\r
            | \r
            findFirst: eb IfPresent: fb IfAbsent: [^ self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Evaluate eb for each element and index.\r
If true is returned, evaluate fb with the element and index,\r
and return the result.  Otherwise, evaluate \`fail\\' and return\r
the result.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb IfAbsent: fail = ( |\r
            | \r
            do: [|:v. :k|\r
                (eb value: v With: k) ifTrue: [^fb value: v With: k].\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first = ( |\r
            | \r
            firstIfAbsent: [ error: 'empty collection' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstIfAbsent: noneBlk = ( |\r
            | \r
               doFirst: [ | :e | ^ e ]\r
            MiddleLast: [ error: 'should not get here' ]\r
               IfEmpty: [ noneBlk value ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gather: aBlock = ( |\r
            | \r
            gather: aBlock Into: list copyRemoveAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gather: aBlock Into: aCollection = ( |\r
            | \r
            do: [|:v. :k|  aCollection addAll: aBlock value: v With: k].\r
            aCollection).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         harmonicMean = ( |\r
            | \r
            (copyMappedBy: [|:x| x naturalLog]) mean exp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 h <- 0.\r
                } \r
            | \r
            do: [|:e| h: h ^^ e hash].\r
            h).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNone: noneBlock = ( |\r
            | \r
            isEmpty ifTrue: [^ noneBlock].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNone: noneBlock IfOne: oneBlock IfMany: manyBlock = ( |\r
             soleElement.\r
            | \r
               doFirst: [ |:e| soleElement: e ]\r
            MiddleLast: [ ^ manyBlock value ]\r
               IfEmpty: [ ^ noneBlock value ].\r
            oneBlock value: soleElement).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includes: v = ( |\r
            | \r
            "Subtle, but important: it says v = e, not e = v.\r
             The argument is in control, not the elements!\r
             You can depend on it! -- dmu"\r
            anySatisfy: [|:e| v = e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: setLikeOperations\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesAll: c = ( |\r
            | "subset"\r
            c do: [ | :v |\r
                (includes: v) ifFalse: [ ^ false ].\r
            ].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: setLikeOperations\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         intersect: c = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copy.\r
            do: [ | :v |\r
                (c includes: v) ifFalse: [ r remove: v ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | 0 = size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fComment: is self a prefix of c?\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrefixOf: c = ( |\r
            | \r
            size <= c size  ifFalse: [^ false].\r
            with: c Do: [ | :prefixElem.  :testElem.  |\r
                prefixElem = testElem ifFalse: [^false].\r
            ].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fComment: is self a suffix of c?\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isSuffixOf: c = ( |\r
            | \r
            with: c ReverseDo: [ | :suffixElem.  :testElem.  |\r
                suffixElem = testElem ifFalse: [^false].\r
            ].\r
            size  <=  c size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Return the key of elem -- Mario, 4/11/95\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyOf: elem = ( |\r
            | \r
            keyOf: elem IfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyOf: elem IfAbsent: ab = ( |\r
            | \r
            "Subtle, but important: it says elem = v, not v = elem.\r
             The argument is in control, not the elements!\r
             You can depend on it!"\r
            findFirst: [| :v | elem = v] IfPresent: [| :v. :k. | k] IfAbsent: ab).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyedStoreStringIfFail: fb = ( |\r
             atPuts.\r
             r.\r
            | \r
            "first collect a series of  ... Put: ..., then sort them\r
             to get a fixpoint"\r
\r
            atPuts: list copyRemoveAll.\r
            do: [|:v. :k|\r
                atPuts addLast:\r
                    ( k storeStringIfFail: [|:e| ^ fb value: e] ),\r
                    ')',\r
                    ' Put: (',\r
                    ( v storeStringIfFail: [|:e| ^ fb value: e] ),\r
                    ')'\r
            ].\r
            atPuts: atPuts asVector.\r
            areKeysOrdered ifFalse: [ atPuts: atPuts copySort].\r
\r
            r: '[|d|\\n\\td: ' & collectionName & ' copyRemoveAll.\\n'.\r
            atPuts do: [| :s. :i. | \r
                r: r & '\\td at: (' & s & '.\\n'.\r
            ].\r
            r: r & '] value'.\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keys = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: list copyRemoveAll.\r
            do: [|:e. :k| r addLast: k].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         leftBracket = '{'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( |\r
            | mapBy: eb Into: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb Into: c = ( |\r
            | \r
            do: [|:v. :k| c add: (eb value: v With: k) WithKey: k].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max = ( |\r
            | reduceWith: [|:e1. :e2| e1 max: e2] IfSingleton: [|:e| e ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mean = ( |\r
            | sum /~ size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         median = ( |\r
             v.\r
            | \r
            v: asVector copySort.\r
            (v at: size/- 2) mean: (v at: size/+ 2)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min = ( |\r
            | reduceWith: [|:e1. :e2| e1 min: e2] IfSingleton: [|:e| e ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minContentsSize = 2.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minElSize = 15.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nonEmpty = ( |\r
            | isEmpty not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         noneSatisfy: b = ( |\r
            | \r
            findFirst: b IfPresent: false IfAbsent: true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOf: v = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            do: [|:e| v = e ifTrue: [i: i succ]].\r
            i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Returns a dictionary mapping each element of this\r
collection to the number of times it occurs in\r
this collection. -- Adam, 5/04\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOfEachElement = ( |\r
             occurrences.\r
            | \r
            occurrences: dictionary copyRemoveAll.\r
            do: [|:e|\r
              occurrences if: e\r
                IsPresentPut: [|:n| n succ] AndDo: []\r
                 IfAbsentPut: [     1     ] AndDo: [].\r
            ].\r
            occurrences).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedClonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         percentile: nth = ( |\r
            | \r
            asVector copySort at: (size * nth) / 100).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fComment: Most collections don\\'t print keys...\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringKey: k = ( |\r
            | '').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fComment: No longer a general method.\r
Use this only for collections, and only\r
for collections of concrete objects.\r
-- dmu\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: smax Depth: dmax = ( |\r
             r.\r
             sizePerEl.\r
             totalSubSize.\r
            | \r
            (dmax <= 0) ||\r
            ((collectionName size +\r
              leftBracket size + continued size +\r
              minContentsSize) >= smax) ifTrue: [\r
                ^ collectionName copyAtMostWithEllipsis: smax.\r
            ].\r
            size = 0 ifTrue: [ ^ collectionName, leftBracket, rightBracket ].\r
\r
            totalSubSize: smax -\r
                (size * separator size) - collectionName size -\r
                leftBracket size - rightBracket size.\r
            sizePerEl: totalSubSize / size max: minElSize.\r
            r: buildStringWith: [ | :e. :k. :oldStr. elString. newSize |\r
                elString:\r
                    (printStringKey: k) &\r
                    (e printStringSize: sizePerEl Depth: dmax pred).\r
                newSize:\r
                    oldStr flatSizeHint + separator size +\r
                    elString flatSizeHint + continued size.\r
                newSize > smax ifTrue: [ ^ (oldStr & continued) flatString ].\r
                elString].\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         product = ( |\r
            | \r
            reduceWith: [|:e1. :e2| e1 * e2] IfSingleton: [|:e| e] IfEmpty: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b = ( |\r
            | \r
            reduceWith: b IfSingleton: [ error: 'singleton!' ]\r
                              IfEmpty: [ error: 'I am empty!' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b IfSingleton: sb = ( |\r
            | \r
            reduceWith: b IfSingleton: sb IfEmpty: [ error: 'I am empty!' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b IfSingleton: sb IfEmpty: mt = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            size = 1 ifTrue: [ ^ sb value: first ].\r
            doFirst: [|:e| r: e]\r
              MiddleLast: [|:e| r: b value: r With: e]\r
              IfEmpty: [r: mt value].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: x = ( |\r
            | \r
            remove: x IfAbsent: [ error: x printString, ' is absent' ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll: aCollection = ( |\r
            | \r
            aCollection do: [|:e| remove: e].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rightBracket = '}'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         rootMeanSquare = ( |\r
             n.\r
             sumsq <- 0.\r
            | \r
            n: size.\r
            do: [|:x| sumsq: sumsq + (x / n) square ].\r
            sumsq squareRoot).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         separator = ', '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            do: [i: i succ].\r
            i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fComment: If this collection has only one element, return that element.\r
Otherwise, raise an error.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         soleElement = ( |\r
            | \r
            ifNone: raiseError\r
             IfOne: [|:e| e]\r
            IfMany: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedBy: cmp Do: b = ( |\r
             queue.\r
            | \r
            "If empty, just return"\r
            isEmpty ifTrue: [^ self].\r
            queue: priorityQueue copyRemoveAll.\r
            queue sorter: cmp.\r
            do: [| :el | queue add: el].\r
            [queue isEmpty] whileFalse: [b value: queue removeFirst].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedDo: b = ( |\r
            | sortedBy: ascendingOrder Do: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         standardDeviation = ( |\r
             m.\r
            | \r
            m: mean.\r
            (reduceWith: [|:sum. :x| sum + ((x - m) square /= size pred)]) squareRoot).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         statePrintString = ( |\r
            | \r
            size <= 7  ifTrue: [ statePrintStringOfElements ] False: [statePrintStringOfSize ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintStringOfElements = ( |\r
             r <- ''.\r
            | \r
                         "safe name prevents loops if collection contains itself"\r
\r
                        doFirst:      [|:e| r: r &      (reflect: e) safeName]\r
                          MiddleLast: [|:e| r: r & ', ' & (reflect: e) safeName]\r
                          IfEmpty:    [ ^ '' ].\r
\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintStringOfSize = ( |\r
            | size printString, ' elements').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringForUnkeyedCollectorIfFail: fb = ( |\r
             ss.\r
            | \r
            "used by unkeyed collections to get a string for a (foo1 & foo2)"\r
            size > 60 ifTrue: [^ fb value: 'too big'].\r
            ss: asVector copyMappedBy: [|:e| \r
                '(', (e storeStringIfFail: [|:e| ^ fb value: e]), ')'.\r
            ].\r
            isOrdered ifFalse: [ ss sort ].\r
            ss reduceWith: [|:e1. :e2| e1, '\\n\\t& ', e2]\r
              IfSingleton: [|:e1| ^ 'collector copyFirst: ', e1]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "used by file out to file out a nice string for empty collections"\r
            isEmpty  \r
                ifFalse: [ fb value: 'collection not empty'     ]\r
                   True: [ collectionName, ' ', 'copyRemoveAll' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = ( |\r
            | prototype).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sum = ( |\r
            | \r
            reduceWith: [|:e1. :e2| e1 + e2] IfSingleton: [|:e| e] IfEmpty: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         unkeyedStoreStringIfFail: fb = ( |\r
            | \r
            isEmpty ifTrue: [^ collectionName, ' ', 'copyRemoveAll'].\r
            '(',\r
                ( storeStringForUnkeyedCollectorIfFail: [|:e| ^ fb value: e] ),\r
             ') as', collectionName capitalize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
            | \r
            c withNonindexable: self Do: [|:v1. :v2. :k1. :k2|\r
                b value: v2 With: v1 With: k2 With: k1].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         withNonindexable: c Do: b = ( |\r
            | \r
            error: 'cannot co-iterate these two collections'.\r
            self).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules collection postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\collector.self
var collector_default = ` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'collector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals collector.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         element <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         flatSizeCache.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         index <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collector' -> () From: ( |\r
             {} = 'Comment: A collector accumulates a collection of collections to be\r
concatenated. The resulting structure can be later converted into\r
a normal collection. Examples:\r
\r
    (1 & 2 & 3) asVector\r
    (1 & (65 asCharacter & 66 asCharacter) asString & 17) asList\r
\r
The contents of a collector can also be flattened by concatenating\r
its elements (assumed to be collections) to produce a single, flat\r
collection. This allows an application to construct a large collection\r
from a number of smaller ones efficiently by deferring all concatenations\r
until the size of the final result is known. This reduces the cost of\r
building a collection by concatenating N shorter collections from O(N^2)\r
to O(N). Examples:\r
\r
    (\\'this\\' & \\' is\\' & \\' a\\' & \\' test\\') flatString\r
    [| s <- \\'\\' | 1000 do: [| :i | s: s & i printString]. s flatString\r
\r
Note: Collectors never contain collectors. If the argument to & is\r
a collector (discovered by double-dispatching, its elements are appended\r
to the receiver. Thus, 1 & (2 & 3) is the same as (1 & 2) & 3. That is,\r
& is associative.\r
\r
Note: flatSizeCache caches the result of computing the size of the flattened\r
collection derived from this collector. This cached value is only a hint; it\r
can lie if some of the elements of the collector change size!\r
\\x7fModuleInfo: Creator: traits collector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collector' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         previous.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         collector = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules collector.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         & el = ( |\r
            | el appendToCollector: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Comment: _\\x7fModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         append: el = ( |\r
            | \r
            ((collector clone element: el) index: index succ) previous: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         appendToCollector: c = ( |\r
             r.\r
             this.\r
             toAdd <- bootstrap stub -> 'globals' -> 'list' -> ().\r
            | \r
            toAdd: toAdd copyRemoveAll.\r
            this: self.\r
            [this isNil] whileFalse: [\r
                toAdd addFirst: this element.\r
                this: this previous.\r
            ].\r
            r: c.\r
            toAdd do: [| :el | r: r append: el].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | byteVector    copyContaining: asVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addFirst: e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | mutableString copyContaining: asVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | asByteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: vector copySize: index succ.\r
            reverseDo: [|:this|  r at: this index Put: this element].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         computeFlatSizeHint = ( |\r
             this.\r
             total <- 0.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                this flatSizeCache \r
                    ifNotNil: [ ^ total + this flatSizeCache ].\r
                total: total + this element size.\r
                this: this previous.\r
            ].\r
            total).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFirst: el = ( |\r
            | collector clone element: el).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatByteVector = ( |\r
            | \r
            flattenIntoIndexable: byteVector    MapBy: [|:e| e asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatList = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addAllFirst: e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatSet = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addAll:      e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatSizeHint = ( |\r
            | \r
            flatSizeCache: computeFlatSizeHint.\r
            flatSizeCache).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatString = ( |\r
            | \r
            flattenIntoIndexable: mutableString MapBy: [|:e| e asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatVector = ( |\r
            | \r
            flattenIntoIndexable: vector        MapBy: [|:e| e       ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         flattenIntoIndexable: proto MapBy: mapBlock = ( |\r
             start.\r
             v.\r
            | \r
            start: realFlatSize.\r
            v: proto copySize: start.\r
            reverseDo: [|:this. c|\r
                c: this element.\r
                start: start - c size.\r
\r
                "hack: worth 37% improvement on the following test:\r
                    a: collector copyFirst: 1 asVector.\r
                    10000 do: [ a: a & 1 asVector].\r
                    _Scavenge. [a flatVector] realTime"\r
\r
                0 upTo: c size Do: [| :i |\r
                    v at: start + i Put: mapBlock value: c at: i.\r
                ].\r
            ].\r
            v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prependIntoGrowable: proto By: prependBlock = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: proto copyRemoveAll.\r
            reverseDo: [|:e| prependBlock value: r With: e].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         realFlatSize = ( |\r
             this.\r
             total <- 0.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                total: total + this element size.\r
                this: this previous.\r
            ].\r
            total).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseDo: doBlock = ( |\r
             this.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                doBlock value: this.\r
                this: this previous.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintString = ( |\r
            | index succ printString, ' elements').\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules collector postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\defaultBehavior.self
var defaultBehavior_default = ` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         defaultBehavior* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'defaultBehavior' -> () From: ( |\r
             {} = 'Comment: This is the default behavior for the lobby and objects that\r
inherit from it. Most objects in the system inherit from the lobby.\\x7fModuleInfo: Creator: defaultBehavior.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != x = ( |\r
            | ( = x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         !== x = ( |\r
            | ( == x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: collectorMaking\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         & el = ( |\r
            | el appendToCollector: (collector copyFirst: self)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         == x = ( |\r
            | _Eq: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: pairing\\x7fComment: create a point\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         @ y = ( |\r
            | point copyX: self Y: y).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: collectorMaking\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         appendToCollector: c = ( |\r
            | c append: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: reflecting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asMirror = ( |\r
            | reflect: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: converting\\x7fComment: override me to get a specialized outliner\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asOutliner = ( |\r
            | \r
            selfObjectModel newOutlinerFor: asMirror).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: converting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | \r
            printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: copying\\x7fComment: return a shallow copy of the receiver\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | _CloneIfFail: [|:error|\r
                'outOfMemoryError' == error ifFalse: [\r
                  error: error\r
                ] True: [\r
                  memory allocationFailed.\r
                  _Clone\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsCanonicalString: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsCollection: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsColor: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsColormapEntry: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsDeadActivationMirror: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsDictionary: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsFloat: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsPair: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsRectangle: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsSet: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsSmallInteger: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         identityHash = ( |\r
            | _IdentityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isMorph = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         key = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Used by printString, supplies the name part of the result.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         namePrintString = ( |\r
            | asMirror safeName).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: referencing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         objectID = ( |\r
            | '<', objectIDNumber printString, '>').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: referencing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         objectIDNumber = ( |\r
            | \r
            _ObjectID).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivide: p = ( |\r
            | p copyX: p x / self  Y:  p y / self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideCeiling: p = ( |\r
            | p copyX: p x /+ self  Y:  p y /+ self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideExact: p = ( |\r
            | p copyX: p x /= self  Y:  p y /= self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideFloor: p = ( |\r
            | p copyX: p x /- self  Y:  p y /- self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideRound: p = ( |\r
            | p copyX: p x /~ self  Y:  p y /~ self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMax: p = ( |\r
            | p copyX: (p x max: self)  Y:  p y max: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMean: p = ( |\r
            | p copyX: (p x mean: self)  Y:  p y mean: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMin: p = ( |\r
            | p copyX: (p x min: self)  Y:  p y min: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMinus: p = ( |\r
            | p copyX: p x - self  Y:  p y - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairPlus: p = ( |\r
            | p copyX: p x + self  Y:  p y + self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairTimes: p = ( |\r
            | p copyX: p x * self  Y:  p y * self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Print me out on the standard output.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         print = ( |\r
            | printString print. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printLine = ( |\r
            | print. '\\n' print. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Objects that print should understand the messages printString,\r
and printStringSize:.\r
\r
Children of the lobby may implement just the message printString and\r
inherit reasonable behavior for the other three messages.\r
(Or may implement printStringState, or printStringName.)\r
\r
To get the UI to print an object, its prototype (not traits) should\r
be annotated with isComplete = true.\r
See nameSize: in traits mirror\r
to understand how this works.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
             sp.\r
            | \r
            sp: statePrintString.\r
            namePrintString, \r
            (sp isEmpty ifTrue: '' False: ['(', sp, ')'])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: An object may implement this if it wants to control the\r
way its printString may be truncated.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: s = ( |\r
             r.\r
            | \r
            r: printString.\r
            r size  <=  s ifTrue:  r  False: [namePrintString]).\r
        } | ) \r
\r
  bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | \r
         error: message = ( | |\r
             _ThrowError: message. )\r
          |)\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: error handling\\x7fComment: same as error: except does not print to the Self shell.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         quietError: message = ( |\r
             env = bootstrap stub -> 'lobby' -> ().\r
            | \r
            env process this suspendWithError:\r
                (env processErrors userError copy\r
                    receiver: self)\r
                    message:  (ensureString: message).\r
            env process this errorContinueValue).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: reflecting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reflect: x = ( |\r
            | x _Mirror).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Part of printString, prints out the specialized state part.\r
Should be overriden in order to print out my state.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         statePrintString = ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a = ( |\r
            | value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b = ( |\r
            | value: a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c = ( |\r
            | value: a With: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d = ( |\r
            | value: a With: b With: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e = ( |\r
            | \r
            value: a With: b With: c With: d).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e With: f = ( |\r
            | value: a With: b With: c With: d With: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e With: f With: g = ( |\r
            | \r
            value: a With: b With: c With: d With: e With: f).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         defaultBehavior = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules defaultBehavior.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         myComment <- 'behavior for the lobby and objects that inherit from it'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules defaultBehavior postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\float.self
var float_default = ` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: e -- natural logarithm base\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         e = 2.71828175.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: IEEE infinity--larger than any other float\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         infinity =  1e100 "infinity".\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         float = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules float.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         myComment <- 'Behavior for floating point numbers.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: pi -- a nice mnuemonic to have\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pi = 3.14159.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         float = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'float' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits float.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != a = ( |\r
            | asFloat _FloatNE: a IfFail: [(= a) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         % a = ( |\r
            | \r
             asFloat _FloatMod: a IfFail: [| :error. :name. |\r
            "Return receiver a receiver. Obeys identity: a%b = a - (b * a/b)."\r
                ('badTypeError' == error) ifTrue: [\r
                    " use double dispatching "\r
                    a moduloFloat: asFloat ] False: [\r
                primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         * a = ( |\r
            | asFloat _FloatMul: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a multiplyFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         + a = ( |\r
            | asFloat _FloatAdd: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a addFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         - a = ( |\r
            | asFloat _FloatSub: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a subtractFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         / a = ( |\r
            | asFloat _FloatDiv: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a divideFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /+ a = ( |\r
            | (/ a) ceil  asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /- a = ( |\r
            | (/ a) floor asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /= a = ( |\r
            | / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /~ a = ( |\r
            | / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < a = ( |\r
            | asFloat _FloatLT: a IfFail: [\r
            a reverseLessThanFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= a = ( |\r
            | asFloat _FloatLE: a IfFail: [\r
            a reverseLessThanOrEqualFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = a = ( |\r
            | asFloat _FloatEQ: a IfFail: [\r
            a equalsFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > a = ( |\r
            | asFloat _FloatGT: a IfFail: [\r
            a reverseGreaterThanFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= a = ( |\r
            | asFloat _FloatGE: a IfFail: [\r
            a reverseGreaterThanOrEqualFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         addBigInteger: a = ( |\r
            | a asFloat + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addFloat: a = ( |\r
            | a + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         addSmallInteger: a = ( |\r
            | a asFloat + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | asInteger asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fComment: fix this to handle big floats, too\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | \r
            asFloat _FloatAsIntIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bitSize = ( |\r
            | typeSizes bitSize:  'self_float').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteSize = ( |\r
            | typeSizes byteSize: 'self_float').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ceil = ( |\r
            | asFloat _FloatCeil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: x IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            ( \r
               _FloatLT: x "Hack! This method is an optimization--dmu"\r
                 IfFail: [^resend.compare: x IfLess: lb Equal: eb Greater: gb]\r
            ) ifTrue: lb False: [ = x ifTrue: eb False: gb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         compareBigInteger: a IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            asFloat compare: a asFloat IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         divideBigInteger: a = ( |\r
            | a asFloat / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         divideFloat: a = ( |\r
            | a / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         divideSmallInteger: a = ( |\r
            | a asFloat / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: a = ( |\r
            | asFloat = a asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsFloat: a = ( |\r
            | a = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         equalsSmallInteger: a = ( |\r
            | a asFloat = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         floor = ( |\r
            | asFloat _FloatFloor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         moduloBigInteger: a = ( |\r
            | a asFloat % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         moduloFloat: a = ( |\r
            | a % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         moduloSmallInteger: a = ( |\r
            | a asFloat % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         multiplyBigInteger: a = ( |\r
            | a asFloat * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         multiplyFloat: a = ( |\r
            | a * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         multiplySmallInteger: a = ( |\r
            | a asFloat * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         one = 1.0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'number' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | \r
            asFloat _FloatPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPrecision: p = ( |\r
            | \r
            asFloat _FloatPrintStringPrecision: p asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanFloat: a = ( |\r
            | a > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanOrEqualFloat: a = ( |\r
            | a >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanOrEqualSmallInteger: a = ( |\r
            | a asFloat >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanSmallInteger: a = ( |\r
            | a asFloat > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanFloat: a = ( |\r
            | a < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanOrEqualFloat: a = ( |\r
            | a <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseLessThanOrEqualSmallInteger: a = ( |\r
            | a asFloat <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseLessThanSmallInteger: a = ( |\r
            | a asFloat < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: functions\\x7fComment: raise to a power; receiver is exponent, argument is base\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: base = ( |\r
            | error: 'fractional exponent').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         round = ( |\r
            | asFloat _FloatRound).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         squareRootPrecision = ( |\r
            | / 10000).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
             s1 <- ''.\r
             s2 <- ''.\r
            | \r
            = infinity         ifTrue: [^ ' 1e100 "infinity"'].\r
            = infinity negate  ifTrue: [^ '-1e100 "negative infinity"'].\r
            "We have two forms of printStrings for floats. Pick whichever\r
             causes the least precision loss in this particular case.\r
             Format 1, obtained by 'printString' may use scientific notation\r
             like 1e-9, but never (seems to) have more than 6 digits of\r
             precision. \r
             Format 2, obtained by 'printStringPrecision:' may have more digits\r
             of precision, but seems to never use scientific notation."\r
            s1: printString.\r
            absoluteValue >= maxSmallInt ifTrue: [\r
                "The Self parser is broken! It can't parse a float constant of\r
                 the form 1000000000.345 when the integer part (as in this \r
                 example) is greater than maxSmallInt. So in this case we \r
                 should not even consider using this format for storeStrings."\r
                ^ s1.\r
            ].\r
            s2: (printStringPrecision: 8). "8 digits of precision, but\r
                                             no exponential notation."\r
            (- s1 eval) absoluteValue compare: (- s2 eval) absoluteValue\r
                        IfLess: s1\r
                         Equal: [s1 size <= s2 size ifTrue: s1 False: s2]\r
                       Greater: s2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         subtractBigInteger: a = ( |\r
            | a asFloat - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractFloat: a = ( |\r
            | a - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         subtractSmallInteger: a = ( |\r
            | a asFloat - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fComment: these return floats\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         truncate = ( |\r
            | asFloat _FloatTruncate).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         two = 2.0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         zero = 0.0.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules float postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\button.self
var button_default = "button _AddSlots: (| \r\n	parent* = traits gui_widget.\r\n	text_widget* = mixins gui_text_widget.\r\n	gui_parent <- nil.\r\n	onPress = (| | 'onPress').\r\n	onRelease = (| | 'onRelease').\r\n|)";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\canvas.self
var canvas_default = "canvas _AddSlots: (|\r\n	widgets = list clone.\r\n	parent* = traits gui_widget.\r\n	superwidget* = mixins gui_superwidget.\r\n    gui_parent <- nil.\r\n	addOutliner: object = (| outliner. slotsContainer. indexableContainer. isVector. indexableLabel. |\r\n		object _GetGUIRepresentation ifNotNil: [\r\n			canvas removeWidget: object _GetGUIRepresentation.\r\n		].\r\n\r\n		outliner: container wcopy.\r\n		outliner setSizeWidth: 0.3 Height: 0.5.\r\n		outliner _AddSlots: (| object = object|).\r\n		fillOutlinerSkeleton: outliner Object: object.\r\n\r\n		slotsContainer: scrollableContainer wcopy.\r\n		slotsContainer setSizeWidth: 1 Height: 4.\r\n		outliner addWidget: slotsContainer.\r\n		outliner _AddSlots: (|slotsContainer = slotsContainer|).\r\n		fillOutlinerSlots: outliner Object: object.\r\n\r\n		isVector: true.\r\n		object _SizeIfFail: [isVector: false].\r\n		isVector ifTrue: [\r\n			indexableLabel: label clone.\r\n			indexableLabel text: 'Indexable'.\r\n			indexableLabel setSizeWidth: 1 Height: 0.5.\r\n			outliner addWidget: indexableLabel.\r\n\r\n			indexableContainer: scrollableContainer wcopy.\r\n			indexableContainer setSizeWidth: 1 Height: 4.\r\n			outliner addWidget: indexableContainer.\r\n			outliner _AddSlots: (|indexableContainer = indexableContainer|).\r\n			fillOutlinerIndexable: outliner Object: object.\r\n		].\r\n\r\n		addWidget: outliner.\r\n		object _SetGUIRepresentation: outliner.\r\n	).\r\n\r\n	fillOutlinerSkeleton: outliner Object: object = (| buttonBar. evaluatorButton. closeButton. |\r\n		outliner addWidget: (label clone text: object _GetName) setSizeWidth: 1 Height: 0.5.\r\n\r\n		buttonBar: container wcopy.\r\n		buttonBar setSizeWidth: 1 Height: 0.5.\r\n		buttonBar orientation: 'horizontal'.\r\n		evaluatorButton: button clone.\r\n		evaluatorButton text: 'Evaluator'.\r\n		evaluatorButton _AddSlots: (|onRelease = (| evaluatorContainer. input. innerButtonBar. temp. |\r\n			evaluatorContainer: container wcopy.\r\n			input: textInput clone.\r\n			evaluatorContainer addWidget: input.\r\n			innerButtonBar: container wcopy orientation: 'horizontal'.\r\n			innerButtonBar addWidget: (button clone text: 'Get It') _AddSlots: (| input = input. onRelease = (| | canvas addOutliner: (gui_parent gui_parent gui_parent object _RunCodeInContext: input text)) |).\r\n			innerButtonBar addWidget: (button clone text: 'Do It') _AddSlots: (| input = input. onRelease = (| | gui_parent gui_parent gui_parent object _RunCodeInContext: input text) |).\r\n			innerButtonBar addWidget: (button clone text: 'Close') _AddSlots: (| onRelease = (| temp. | \r\n				temp: gui_parent gui_parent gui_parent size.\r\n				gui_parent gui_parent gui_parent setSizeWidth: (temp width) Height: (temp height - 0.1).\r\n				temp: gui_parent gui_parent gui_parent position.\r\n				gui_parent gui_parent gui_parent setPositionX: (temp x) Y: (temp y + 0.1).\r\n				gui_parent gui_parent gui_parent removeWidget: gui_parent gui_parent.\r\n			)|).\r\n			evaluatorContainer addWidget: innerButtonBar.\r\n			gui_parent gui_parent addWidget: evaluatorContainer.\r\n			temp: gui_parent gui_parent size.\r\n			gui_parent gui_parent setSizeWidth: (temp width) Height: (temp height + 0.1).\r\n			temp: gui_parent gui_parent position.\r\n			gui_parent gui_parent setPositionX: (temp x) Y: (temp y - 0.1).\r\n		)|).\r\n		closeButton: button clone.\r\n		closeButton text: 'Close'.\r\n		closeButton _AddSlots: (|onRelease = (| | canvas removeWidget: gui_parent gui_parent)|).\r\n		buttonBar addWidget: evaluatorButton.\r\n		buttonBar addWidget: closeButton.\r\n		outliner addWidget: buttonBar.\r\n	).\r\n\r\n	fillOutlinerSlots: outliner Object: object = (| slotNameVector. methodNameVector. slotsContainer. |\r\n		slotsContainer: outliner slotsContainer.\r\n		slotsContainer widgets do: [|:x| slotsContainer removeWidget: x].\r\n\r\n		slotNameVector: object _GetParentSlotsAsVector.\r\n\r\n		slotNameVector do:\r\n			[| :slotName. slotButton. |\r\n				slotButton: button clone.\r\n				slotButton _AddSlots: (| textWithoutStar = slotName|).\r\n				slotButton text: slotName , '*'.\r\n				slotButton _AddSlots: (| onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _GetSlot: textWithoutStar))|).\r\n				slotsContainer addWidget: slotButton].\r\n\r\n		slotNameVector: object _GetDataSlotsAsVector.\r\n\r\n		slotNameVector do:\r\n			[| :slotName. slotButton. |\r\n				slotButton: button clone.\r\n				slotButton text: slotName.\r\n				slotButton _AddSlots: (| onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _GetSlot: text))|).\r\n				slotsContainer addWidget: slotButton].\r\n\r\n		methodNameVector: object _GetMethodSlotsAsVector.\r\n\r\n		methodNameVector do:\r\n			[| :methodObject. methodContainer. methodLabel. methodCode. methodButtons. updateButton. resetButton. |\r\n				methodLabel: label clone setSizeWidth: 0.30 Height: 1.\r\n				methodCode: textInput clone.\r\n				methodLabel text: methodObject name.\r\n				methodCode _AddSlots: (| originalCode <- methodObject code|).\r\n				methodCode text: methodObject code.\r\n\r\n				methodButtons: container wcopy setSizeWidth: 0.1 Height: 1.\r\n				updateButton: button clone text: ''.\r\n				updateButton setColorR: 0.1 G: 0.7 B: 0.5 A: 1.\r\n				updateButton _AddSlots: (| methodCode = methodCode. methodLabel = methodLabel. |).\r\n				updateButton _AddSlots: (|onRelease = (| addSlotsCommand. | \r\n					addSlotsCommand: '_AddSlots: (| ' , methodLabel text , ' = (' , methodCode text , ')|)'.\r\n					gui_parent gui_parent gui_parent gui_parent object _RunCodeInContext: addSlotsCommand.\r\n				) |).\r\n				resetButton: button clone text: ''.\r\n				resetButton setColorR: 0.6 G: 0.2 B: 0.3 A: 1.\r\n				resetButton _AddSlots: (| methodCode = methodCode |).\r\n				resetButton _AddSlots: (|onRelease = (| | methodCode text: methodCode originalCode)|).\r\n				methodButtons addWidget: updateButton.\r\n				methodButtons addWidget: resetButton.\r\n\r\n				methodContainer: container wcopy.\r\n				methodContainer orientation: 'horizontal'.\r\n				((methodContainer addWidget: methodLabel) addWidget: methodCode) addWidget: methodButtons.\r\n				slotsContainer addWidget: methodContainer].\r\n		\r\n	).\r\n\r\n	fillOutlinerIndexable: outliner Object: object = (| slotNameVector. methodNameVector. indexableContainer. index. buttonUtil. |\r\n		indexableContainer: outliner indexableContainer.\r\n		indexableContainer widgets do: [|:x| indexableContainer removeWidget: x].\r\n\r\n		index: 0.\r\n		object do:\r\n			[| :valueAtIndex. indexButton. |\r\n				indexButton: button clone.\r\n				indexButton text: '<' , index asString , '>'.\r\n				indexButton _AddSlots: (|\r\n						vectorIndex = index.\r\n						onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _At: vectorIndex))\r\n					|).\r\n				indexableContainer addWidget: indexButton.\r\n				index: index + 1.\r\n			].\r\n		\r\n	).\r\n|).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\container.self
var container_default = "container _AddSlots: (|\r\n	widgets = list clone.\r\n	parent* = traits gui_widget.\r\n	superwidget* = mixins gui_superwidget.\r\n	gui_parent <- nil.\r\n	orientation = (| | _CallMethodByProxy: 'get_orientation' Arguments: nil).\r\n	orientation: orient = (| | _CallMethodByProxy: 'set_orientation' Arguments: orient).\r\n	orientationIsVertical = (| | orientation == 'vertical').\r\n	setOrientationIsVertical: bool = (| | orientation: (bool ifTrue: ['vertical'] False: ['horizontal'])).\r\n|).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\label.self
var label_default = "label _AddSlots: (| \r\n	parent* = traits gui_widget.\r\n	text_widget* = mixins gui_text_widget.\r\n	gui_parent <- nil.\r\n|).\r\n";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\mixins_gui_superwidget.self
var mixins_gui_superwidget_default = "mixins _AddSlots: (| gui_superwidget = (|\r\n	addWidget: widget = (| | _CallMethodByProxy: 'add_widget' Arguments: widget. widgets add: widget. widget gui_parent: self. self).\r\n	removeWidget: widget = (| | \r\n    	_CallMethodByProxy: 'remove_widget' Arguments: widget.\r\n    	widgets remove: widget IfAbsent: ['widget not present to remove'].\r\n		widget gui_parent: nil. self).\r\n	removeAllWidgets = (| |\r\n		widgets do: [|:w| removeWidget: w].\r\n	).\r\n	wcopy = (| c. | c: clone. c _AddSlots: (| widgets = list copyRemoveAll|). c).\r\n|) |).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\mixins_gui_text_widget.self
var mixins_gui_text_widget_default = "mixins _AddSlots: (| gui_text_widget = (|\r\n	text = (| | _CallMethodByProxy: 'get_text' Arguments: nil).\r\n	text: t = (| | _CallMethodByProxy: 'set_text' Arguments: t).\r\n|) |)";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\scrollableContainer.self
var scrollableContainer_default = "scrollableContainer _AddSlots: (|\r\n	widgets = list clone.\r\n	parent* = traits gui_widget.\r\n	superwidget* = mixins gui_superwidget.\r\n    gui_parent <- nil.\r\n	orientation = (| | _CallMethodByProxy: 'get_orientation' Arguments: nil).\r\n	orientation: orient = (| | _CallMethodByProxy: 'set_orientation_clone' Arguments: orient).\r\n	orientationIsVertical = (| | orientation == 'vertical').\r\n	setOrientationIsVertical: bool = (| | orientation: (bool ifTrue: ['vertical'] False: ['horizontal'])).\r\n|).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\test_example.self
var test_example_default = "_AddSlots: (| testContainer = container wcopy. \r\n			  subContainer = container wcopy. \r\n			  spacingContainer = container wcopy. \r\n			  testScrollable = scrollableContainer wcopy. \r\n			  specialLabel = (label clone text: '5') setSizeWidth: 1 Height: 0.3.\r\n			  specialButton = (button clone text: '6') setSizeWidth: 1 Height: 0.3|).\r\ntestContainer setSizeWidth: 0.25 Height: 0.4.\r\ntestContainer addWidget: \r\n	((((subContainer setOrientationIsVertical: false) setSizeWidth: 1 Height: 0.2)\r\n		addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1))\r\n		addWidget: ((button clone text: '2') setSizeWidth: 1 Height: 1)).\r\ntestContainer addWidget: testScrollable.\r\ntestScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1).\r\ntestScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r\ntestScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r\ntestScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1).\r\ntestScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r\ntestScrollable addWidget: specialLabel.\r\ntestScrollable addWidget: specialButton.\r\nsubContainer setColorR: 0.4 G: 0.1 B: 0.3 A: 1.\r\nspacingContainer setColorR: 0.1 G: 0.2 B: 0.5 A: 1.\r\nspecialLabel setColorR: 0.1 G: 0.2 B: 0.5 A: 1.\r\nspecialButton setColorR: 0.1 G: 0.7 B: 0.5 A: 1.\r\ntestContainer addWidget: (textInput clone text: '3').\r\n\r\ncanvas addWidget: testContainer\r\n\r\n'Containers are always filled in one axis. If horizontal, their subwidgets will fill their entire width, If vertical, their height will be filled'.\r\n'To create empty space in a filled axis, add an empty container'.";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\textInput.self
var textInput_default = "textInput _AddSlots: (| \r\n	parent* = traits gui_widget.\r\n	text_widget* = mixins gui_text_widget.\r\n	gui_parent <- nil.\r\n|).";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\gui_files\traits_gui_widget.self
var traits_gui_widget_default = "lobby traits _AddSlots: (| gui_widget = (|\r\n	parent* = lobby.\r\n	position: pos = (| | _CallMethodByProxy: 'set_position' Arguments: pos).\r\n	setPositionX: newX Y: newY = (| | position: (| x = newX. y = newY|)).\r\n	position = (| | _CallMethodByProxy: 'get_position' Arguments: nil).\r\n	size: newSize = (| | _CallMethodByProxy: 'set_size' Arguments: newSize).\r\n	setSizeWidth: newWidth Height: newHeight = (| | size: (| height = newHeight. width = newWidth|)).\r\n	size = (| | _CallMethodByProxy: 'get_size' Arguments: nil).\r\n	setColor: color = (| | _CallMethodByProxy: 'set_color' Arguments: color).\r\n	setColorR: newR G: newG B: newB A: newA = (| | setColor: (| r = newR. g = newG. b = newB. a = newA|)).\r\n|) |)";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\indexable.self
var indexable_default = ` '30.25.0'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         indexable = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules indexable.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         myComment <- 'Indexable collection operations.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: InitializeToExpression: (\\'30.25.0\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.25.0'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         indexable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( |\r
             {} = 'Comment: vector-like, but not necessarily writable\\x7fModuleInfo: Creator: traits indexable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: tokenizing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         asTokensSeparatedByItemsSatisfying: aBlock = ( |\r
             result.\r
             token.\r
            | \r
            result: list copyRemoveAll.\r
            token: copyRemoveAll.\r
            do: [|:c|\r
              (aBlock value: c) ifTrue: [\r
                 token isEmpty ifFalse: [result add: token. token: copyRemoveAll]\r
              ] False: [token: token, c ]\r
            ].\r
            token isEmpty ifFalse: [result add: token].\r
            result).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            (firstKey <= k) && [k <= lastKey]\r
                ifTrue: [at: k] False: [b value: k]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddFirst: x = ( |\r
             r.\r
             s <- 0.\r
            | \r
            s: size.\r
            r: copySize: s succ.\r
            r copyRangeDstPos: 1 SrcArray: self SrcPos: 0 Len: s IfFail: [\r
                do: [|:v. :k| r at: k succ Put: v].\r
            ].\r
            r first: x.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddLast: x = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copySize: size succ.\r
            r last: x.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: copy at most n elements\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMost: n = ( |\r
            | \r
            size <= n ifTrue: [^copy].\r
            copySize: n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start = ( |\r
            | \r
            "Copy elements in the range [start..lastKey]."\r
            copyFrom: start UpTo: lastKey succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start Size: n = ( |\r
            | \r
            copyFrom: start UpTo: start + n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start UpTo: stop = ( |\r
             r.\r
            | \r
            "Copy elements in the range [start..stop-1]."\r
            r: copySize: stop - start.\r
            start = firstKey ifTrue: [^r]. "an optimization -- dmu 1/92"\r
\r
            r copyRangeDstPos: 0 SrcArray: self SrcPos: start Len: stop - start IfFail: [\r
                stop - start do: [|:i| r at: i Put: at: i + start].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | errBlk value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyReversed = ( |\r
            | \r
            [ copy ] onReturn: [|:r|\r
              reverseDo: [|:e. :i| r at: size - i - 1 Put: e]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n = ( |\r
            | copySize: n FillingWith: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutFirst = ( |\r
             r.\r
             s <- 0.\r
            | \r
            s: size.\r
            0 = s ifTrue: [^ copySize: 0].\r
            r: (copySize: s pred).\r
            r copyRangeDstPos: 0 SrcArray: self SrcPos: 1 Len: s - 1 IfFail: [\r
                r do: [|:v. :k| r at: k Put: at: k succ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutLast = ( |\r
            | \r
            copySize: size pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: If p is a prefix of this object, return a copy of\r
this object with the prefix removed. Otherwise\r
just return a copy of this object. -- Adam & Alex, 4/04\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutPrefix: p = ( |\r
            | \r
            (p isPrefixOf: self) ifTrue: [copyFrom: p size] False: [copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: If s is a suffix of this object, return a copy of\r
this object with the suffix removed. Otherwise\r
just return a copy of this object. -- Adam & Alex, 4/04\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutSuffix: s = ( |\r
            | \r
            (s isSuffixOf: self) ifTrue: [copyFrom: firstKey UpTo: (lastKey - s size) succ] False: [copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: traits indexable descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | 'Return a copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: filler = ( |\r
            | \r
            'Return a copy of the receiver with size n. If n is\r
             larger than the size of the receiver, fill the extra\r
             slots with filler.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | \r
            isEmpty ifTrue: [^ self].  "An optim."\r
            firstKey to: lastKey Do: [|:i| b value: (at: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = bootstrap stub -> 'globals' -> 'nil' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findSubstring: subString IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            findSubstring: subString StartingAt: firstKey IfPresent: presentBlock IfAbsent: absentBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findSubstring: subString StartingAt: start IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            start  to:  size - subString size  Do: [|:i|\r
              subString findFirst: [|:c. :j| c != (at: i + j)]\r
                        IfPresent: []\r
                        IfAbsent:  [^ presentBlock value: i].\r
            ].\r
            absentBlock value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstIfAbsent: noneBlk = ( |\r
            | \r
            at: firstKey IfAbsent: noneBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstKey = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         if: error IsIndex: outOfBoundsBlock Index: i ElseFailPrim: prim = ( |\r
            | \r
            ('badIndexError' isPrefixOf: error) ||\r
            ['badSignError'  isPrefixOf: error] \r
                ifTrue: [outOfBoundsBlock value: i]\r
                 False: [primitiveFailedError: error Name: prim]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesSubstring: subString = ( |\r
            | \r
            findSubstring: subString IfPresent: true IfAbsent: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: split and join\\x7fComment: Joins a collection of items with seq. Returns a\r
a collection with the same type as seq.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         joinUsing: seq = ( |\r
             nc.\r
            | \r
            nc: seq copyRemoveAll.\r
            do: [|:e| nc: nc, e, seq].\r
            nc isEmpty\r
             ifTrue: [ nc ]\r
              False: [ nc copyFrom: 0 UpTo: nc size - seq size ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyAt: v = ( |\r
            | \r
            keyAt: v IfAbsent: [ error: 'value not found in collection' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyAt: v IfAbsent: a = ( |\r
            | \r
            do: [|:v2. :k| v = v2 ifTrue: [^ k]].\r
            a value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last = ( |\r
            | \r
            lastIfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastIfAbsent: noneBlk = ( |\r
            | \r
            at: lastKey IfAbsent: noneBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastKey = ( |\r
            | size pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Replaces all non-overlapping occurrences of the\r
source subsequence in self with the destination\r
sequence.  When the source subsequence is empty,\r
the destination sequence is inserted at the start,\r
at the end, and between every element in self.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replace: old With: new = ( |\r
             dst.\r
             dstPos <- 0.\r
             oldEnds.\r
             oldStarts.\r
             srcPos <- 0.\r
            | \r
            "not optimal, but linear"\r
\r
            oldStarts: list copyRemoveAll.\r
            [srcPos  <=  (size - old size)]  whileTrue: [\r
              findSubstring: old \r
                 StartingAt: srcPos \r
                  IfPresent: [|:p| oldStarts addLast: p.\r
                                   srcPos: p + (1 max: old size)]\r
                   IfAbsent: [srcPos: size "no more matches: exit the loop"].\r
            ].\r
            oldStarts isEmpty ifTrue: [^ self].\r
\r
            dst: copySize: size + (oldStarts size * (new size - old size)).\r
            dstPos: oldStarts first.\r
            oldEnds: oldStarts copy.\r
            oldEnds removeFirst.\r
            oldEnds addLast: size.\r
            oldStarts with: oldEnds Do: [|:from. :to|\r
              new do: [|:x| dst at: dstPos Put: x.\r
                            dstPos: dstPos succ].\r
\r
              from + old size  upTo: to\r
                                 Do: [|:i| dst at: dstPos Put: at: i.\r
                                           dstPos: dstPos succ].\r
            ].\r
            dst).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Returns a copy of this collection, with any elements that\r
satisfy the conditionBlk replaced with the result of\r
running the replacementBlk.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replaceAllSatisfying: conditionBlk With: replacementBlk = ( |\r
             c.\r
            | \r
            c: copy.\r
            do: [|:v. :k|\r
              (conditionBlk value: v With: k) ifTrue: [\r
                c at: k Put: replacementBlk value: v With: k.\r
              ].\r
            ].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Removes the range [start...end) from this collection\r
and insert the specified new stuff in its place.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replaceFrom: start UpTo: end With: newStuff = ( |\r
             dst.\r
             dstPos.\r
            | \r
            dst: copySize: (size - (end - start)) + newStuff size.\r
            dstPos: start.\r
            newStuff do: [|:x| dst at: dstPos Put: x.\r
                               dstPos: dstPos succ].\r
            end upTo: size Do: [|:i| dst at: dstPos Put: at: i.\r
                                     dstPos: dstPos succ].\r
            dst).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: b = ( |\r
            | \r
            isEmpty ifTrue: [^ self].  "An optim."\r
            lastKey downTo: firstKey Do: [|:i| b value: (at: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: Similar to python. Useful wrapper to copyFrom:UpTo:\r
\r
\\'hello\\' slice: 0 @ infinity ==> \\'hello\\'\r
\\'hello\\' slice: 1 @ 3 ==> \\'el\\'\r
\\'hello\\' slice: -2 @ -1 ==> \\'l\\'\r
\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         slice: aPair = ( |\r
             start.\r
             stop.\r
            | \r
            start: (aPair x < 0 ifTrue: [size + aPair x] False: [aPair x]).\r
            stop:  (aPair y < 0 ifTrue: [size + aPair y] False: [aPair y]).\r
            aPair y = infinity ifTrue: [stop: size].\r
            copyFrom: start UpTo: stop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: split and join\\x7fComment: Splits a sequence of items with seq into a list.\r
eg \\'hello\\' splitOn: \\'ll\\' ---> (\\'he\\' & \\'o\\') asList\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         splitOn: seq = ( |\r
             i.\r
             l.\r
             p.\r
            | \r
            l: list copyRemoveAll.\r
            l add: 0.\r
            i: 0.\r
            [i < size] whileTrue: [\r
              findSubstring: seq\r
                 StartingAt: i\r
                  IfPresent: [|:in| l add: in. i: in + 1]\r
                   IfAbsent: [i: size]].\r
            l add: size. \r
            p: sequence copyRemoveAll.\r
            p add: (copyFrom: 0 UpTo: (l at: 1)).\r
            i: 1.\r
            [i < (l size - 1)] whileTrue: [\r
              p add: (copyFrom: (l at: i) + seq size UpTo: (l at: i + 1)).\r
              i: i + 1].\r
            p).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: unit tests\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unitTests = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits indexable unitTests.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits indexable unitTests parent.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: b = ( |\r
            | \r
            b value ifFalse: [error: 'assertion failure']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         fail = ( |\r
            | assert: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         run = ( |\r
            | \r
            testCopyWithoutPrefix.\r
            testCopyWithoutSuffix.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testCopyWithoutPrefix = ( |\r
            | \r
            assert: ('abcdefghij' copyWithoutPrefix: '') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'a') = 'bcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abc') = 'defghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'bc') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abcdefghij') = ''.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abcdefghijklm') = 'abcdefghij'.\r
            assert: ((1 & 2 & 3 & 4) asVector copyWithoutPrefix: (1 & 2) asVector) = (3 & 4) asVector.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testCopyWithoutSuffix = ( |\r
            | \r
            assert: ('abcdefghij' copyWithoutSuffix: '') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'j') = 'abcdefghi'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'hij') = 'abcdefg'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'hi') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'abcdefghij') = ''.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'xyzabcdefghij') = 'abcdefghij'.\r
            assert: ((1 & 2 & 3 & 4) asVector copyWithoutSuffix: (3 & 4) asVector) = (1 & 2) asVector.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
             i <- 0.\r
             last <- 0.\r
            | \r
            i: firstKey.\r
            last: lastKey.\r
            c do: [|:v. :k|\r
                i <= last ifFalse: [^ self].\r
                b value: (at: i) With: v With: i With: k.\r
                i: i succ.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c ReverseDo: b = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            i: lastKey.\r
            c reverseDo: [|:v. :k| \r
                i >= firstKey ifFalse: [^self].\r
                b value: (at: i) With: v With: i With: k.\r
                i: i pred.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         withNonindexable: c Do: b = ( |\r
            | with: c Do: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableIndexable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( |\r
             {} = 'Comment: writable and indexable\\x7fModuleInfo: Creator: traits mutableIndexable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: concatenating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , c = ( |\r
             new.\r
             s1 <- 0.\r
             s2 <- 0.\r
            | \r
            s1: size.\r
            s2: c size.\r
            new: (copySize: s1 + s2).\r
            new copyRangeDstPos: s1 SrcArray: c SrcPos: 0 Len: s2 IfFail: [\r
                s2 do: [|:i| new at: i + s1 Put: (c at: i)].\r
            ].\r
            new).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | \r
            at: k Put: v\r
                  IfAbsent: [| :k | error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 k.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copySize: c size.\r
            k: firstKey.\r
            c do: [ | :v | r at: k Put: v. k: k succ ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySort = ( |\r
            | copy sort).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: cmp = ( |\r
            | copy sortBy: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillFrom: c = ( |\r
            | with: c Do: [|:v1. :v2. :k1. :k2| at: k1 Put: v2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillWith: v = ( |\r
            | firstKey to: lastKey Do: [ |:k| at: k Put: v ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first: e = ( |\r
            | at: firstKey Put: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         interpolate: p From: v = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copy.\r
            do: [|:e. :k. | r at: k Put: e interpolate: p From: v at: k].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last: e = ( |\r
            | at: lastKey Put: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         mergeFirst: f Middle: m Last: l Into: dst By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 in1.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 in2.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 out.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 v1.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 v2.\r
                } \r
            | \r
            in1:  f.\r
            in2:  m succ.\r
            out:  f.\r
            v1:   (at: in1).\r
            v2:   (at: in2).\r
            [(in1 <= m) && (in2 <= l)] whileTrue: [\r
                (cmp element: v2 Precedes: v1) ifTrue: [\r
                    "this comparison order preserves stability"\r
                    dst at: out Put: v2.\r
                    out: out succ.\r
                    in2: in2 succ.\r
                    in2 <= l ifTrue: [v2: (at: in2)].\r
                ] False: [\r
                    dst at: out Put: v1.\r
                    out: out succ.\r
                    in1: in1 succ.\r
                    in1 <= m ifTrue: [v1: (at: in1)].\r
                ].\r
            ].\r
            in1 to: m Do: [| :i | dst at: out Put: (at: i). out: out succ ].\r
            in2 to: l Do: [| :i | dst at: out Put: (at: i). out: out succ ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mergeSortFirst: first Count: count By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 temp.\r
                } \r
            | \r
            "Sort using the mergesort algorithm. Mergesort is a\r
             worst-case O(NlogN) sorting algorithm that usually does\r
             only half as many comparisons than heapsort or quicksort."\r
\r
            "Details: recursively split the range to be sorted into two\r
             halves, mergesort each half, then merge the two halves together.\r
             An extra copy of the data is used as temporary storage and\r
             successive merge phases copy data back and forth between the\r
             receiver and this copy. The recursion is set up so that the\r
             final merge is performed into the receiver, culminating with\r
             the receiver being completely sorted."\r
\r
            "special check for sorting empty vector"\r
            (size = 0) && [(first = 0) && [count = 0]] ifTrue: [ ^ self ].\r
\r
            (first >= size) || [first < 0] ifTrue: [\r
              ^ error: 'first is outside vector bounds in mergeSort' ].\r
            0 > count ifTrue: [\r
              ^ error: 'negative count argument to mergeSort:First:Count:By:' ].\r
\r
            0 = count ifTrue: [ ^ self ].\r
\r
            temp: copy.\r
            mergeSortFirst: first Last: first + count pred\r
                       Src: temp Dst: self By: cmp.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         mergeSortFirst: f Last: l Src: src Dst: dst By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 m.\r
                } \r
            | \r
            "Split the range to be sorted in half, sort each half, and\r
             merge the two half-ranges into dst."\r
            f = l ifTrue: [ ^ self ].\r
            m: (f + l) / 2.\r
            mergeSortFirst: f      Last: m Src: dst Dst: src By: cmp.\r
            mergeSortFirst: m succ Last: l Src: dst Dst: src By: cmp.\r
            src mergeFirst: f Middle: m Last: l Into: dst By: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'indexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverse = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: size pred.\r
            s < 0 ifTrue: [ ^self].\r
            firstKey to: lastKey / 2 Do: [| :i. t |\r
                t: at: i.\r
                at: i      Put: (at: s - i).\r
                at: s - i  Put: t.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sort = ( |\r
            | \r
            sortBy: ascendingOrder).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortBy: cmp = ( |\r
            | \r
            "If empty, just return"\r
            isEmpty ifTrue: [^ self]. \r
            mergeSortFirst: 0 Count: size By: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            case\r
              if: [isEmpty]  Then: [ collectionName, ' copy' ]\r
              If: [(reflect: first) isComplete not]  Then: [ fb value: 'first elem is not complete' ]\r
              Else: [ \r
                findFirst: [|:e| first !== e ] \r
                IfPresent: [ unkeyedStoreStringIfFail: fb]\r
                IfAbsent:  [ collectionName, ' copySize: ', size storeString,\r
                             '  FillingWith: ', \r
                                (first storeStringIfFail: [|:e| ^ fb value: 'first elem has no store string: ', e])\r
                ].\r
            ]).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules indexable postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\integer.self
var integer_default = ` 'Sun-$Revision: 30.12 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
        \r
         integer = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules integer.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.12 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'integerIteration\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         integer = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'integer' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits integer.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round up.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /+ a = ( |\r
            | (+ a pred) / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round down.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /- a = ( |\r
            | \r
            (/= a) floor asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide exactly.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /= a = ( |\r
            | (% a) = 0 ifTrue: [/ a] False: [asFloat /= a asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round. This tends to round up.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /~ a = ( |\r
            | (+ a half) / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         absDigitListBase: base Do: blk = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 rem <- 0.\r
                } \r
            | \r
            rem: self.    "(*) see comment above"\r
            [0 != rem] whileTrue: [| q <- 0. |\r
                q: rem / base.\r
                blk value: rem - (q * base). "Faster than 'rem % base'."\r
                rem: q.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         as = ( |\r
            | asIfFail: [ error: 'not a valid object ID']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asCharacter = ( |\r
            | \r
            asCharacterIfFail: [ error: 'not a legal character' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asCharacterIfFail: block = ( |\r
            | '' characterFor: self IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDigitList = ( |\r
            | asDigitList: 10).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDigitList: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 digits.\r
                } \r
            | \r
            digits: list copyRemoveAll.\r
            digitListBase: base Do: [|:d| digits addFirst: d].\r
            digits).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asIfFail: block = ( |\r
            | _AsObjectIfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: vector copySize: self.\r
            do: [| :i | r at: i Put: i ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         binaryPrintString = ( |\r
            | printStringBase:  2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ceil = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         decimalPrintString = ( |\r
            | printStringBase: 10).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         digitListBase: base Do: blk = ( |\r
            | \r
            "Iterate 'blk' over the digits in the receiver when expressed in\r
             base 'base'. The least significant digit is produced first."\r
            (2 > base) || [base != base asInteger] ifTrue: [\r
                ^ error: 'base must be an integer > 2'.\r
            ].\r
            absoluteValue absDigitListBase: base Do: blk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         even = ( |\r
            | ^ ( % 2) = 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         factorial = ( |\r
            | <= 1 ifTrue: 1 False: [ * predecessor factorial ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         factors = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 n <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            "Return list of prime factors in receiver."\r
            >= 1 ifFalse: [ error: 'factors not defined for non-pos int' ].\r
            n: self.\r
            r: list copyRemoveAll.\r
            [ n even ] whileTrue: [   r add: 2. n: n / 2. ].\r
            i: 3.\r
            [ n > 1  ] whileTrue: [\r
                (n % i) = 0 ifTrue: [ r add: i. n: n / i. ]\r
                             False: [ i: i + 2 ].\r
            ].\r
            ^ r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fibonacci = ( |\r
            | \r
            <= 1 ifTrue: [ self ]\r
                  False: [ predecessor fibonacci + (- 2) fibonacci ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         floor = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gcd: a = ( |\r
            | \r
            "Find greatest common divisor using Euclid's algorithm."\r
            ^ * sign gcdPositive: a * a sign).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gcdExtended: a = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 aSign <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 g <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 selfSign <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 tmp.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 x <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 y <- 47.\r
                } \r
            | \r
            selfSign: sign.\r
            aSign:  a sign.\r
            tmp: absoluteValue gcdExtendedPositive: a absoluteValue.\r
            g: tmp x.\r
            x: tmp y x * selfSign.\r
            y: tmp y y * aSign. \r
            ^ g@(x@y)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         gcdExtendedPositive: a = ( |\r
            | \r
            "Implementation of gcdExtended for non-negative integers."\r
            a = 0 ifTrue: [ ^ "self"@(1@0). ]\r
                   False: [ | g <- 47. x <- 47. y <- 47. tmp. | \r
                       tmp: a gcdExtended: % a. \r
                       g: tmp x.\r
                       x: tmp y y.\r
                       " use / instead of /- below:\r
                         ( /- rounds towards neg inf,\r
                           /  just does normal thing within type\r
                           Problem with /- is that it overflows\r
                           for integers bigger than max float -- dmu"\r
                       y: tmp y x - (( / a ) * x).\r
                       ^ g@(x@y).\r
                   ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         gcdPositive: a = ( |\r
            | \r
            "Implementation of gcd for positive receiver and arg."\r
            a = 0 ifTrue: [ ^ self. ]\r
                   False: [ ^ a gcdPositive: % a ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexPrintString = ( |\r
            | printStringBase: 16).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         high16Bits = ( |\r
            | ( >> 16) && 16rffff).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         inverseMod: n = ( |\r
             g <- 47.\r
             tmp.\r
             x <- 47.\r
             y <- 47.\r
            | \r
            "Find multiplicative inverse of receiver modulo n using \r
             extended version of Euclid."\r
            tmp: gcdExtended: n.\r
            g: tmp x.   \r
            x: tmp y x.\r
            y: tmp y y.    "Now gcd = g = x*self + y*n."\r
            g > 1 ifTrue: [ \r
                error:   printString, ' does not have an inverse modulo ',\r
                       n printString.\r
            ].\r
            ^ x %+ n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime = ( |\r
            | \r
            "Deterministic test for primality. This test is slow for\r
             very big integers, but faster than the probabilistic test for\r
             moderate sized integers."\r
\r
            ( <= 1)   ifTrue: [ ^ false. ]. "First all the special cases."\r
            = 2       ifTrue: [ ^ true.  ].\r
            even      ifTrue: [ ^ false. ].\r
            = 3       ifTrue: [ ^ true.  ].\r
            (% 3) = 0 ifTrue: [ ^ false. ].\r
\r
            "Look for divisors; to save time avoid multiples of 2 and 3."\r
            5 to: squareRoot By: 6 Do: [ | :i | \r
                ( %    i   ) = 0 ifTrue: [ ^ false ].\r
                ( % (i + 2)) = 0 ifTrue: [ ^ false ].\r
            ].\r
            ^ true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91. Probabilistic (fast) test for primality. reps is the number\r
                 of iterations done. The probability of incorrectly returning \r
                 true (when the receiver is not a prime), is smaller than \r
                 1/4^reps. This assumes an ideal random number generator.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime: reps = ( |\r
            | isPrime: reps Random: random copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime: reps Random: rand = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 m <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 q <- 47.\r
                } \r
            | \r
            "The same as isPrime: reps, but caller supplies the random\r
             number generator rand."\r
\r
            <= 10000 ifTrue: [ ^ isPrime. ]. "Use deterministic method."\r
            "A higher cross over value should be preferred, but then it\r
             becomes a pain to test the following code, since the \r
             computations will overflow to very slow bigInt's."\r
\r
            even     ifTrue: [ ^ false. ].\r
\r
            "Faster to filter out non-primes if we first try finding\r
             small divisors."\r
            3 to: (3 * reps min: squareRoot) By: 2 Do: [ | :i | \r
                ( % i) = 0 ifTrue: [ ^ false ].\r
            ].\r
\r
            q: 0.      "Get rid of all even factors in self - 1."\r
            m: pred.\r
            [ m even ] whileTrue: [ m: m / 2.  q: q + 1. ].\r
            reps do: [ | b <- 47. c <- 47. |\r
                b: (rand integer: pred) + 1.\r
                (gcd: b) > 1 ifTrue: [ ^ false. ].\r
                c: b power: m Mod: self.\r
                c != 1 ifTrue: [\r
                    [ | :exit |\r
                        q do: [\r
                            c = pred ifTrue: [ exit value: true.]. \r
                            c: (c * c) % self.\r
                        ].\r
                        exit value: false.\r
                    ] loopExitValue ifFalse: [ ^ false. ].\r
                ].\r
            ].\r
            ^ true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         low16Bits = ( |\r
            | && 16rffff).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime = ( |\r
            | \r
            "Return next prime number strictly bigger than receiver, \r
             using deterministic primality test."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime: n = ( |\r
            | \r
            "As nextPrime, but using probabilistic primality test with\r
             n iterations."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime: n]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime: n Random: rand = ( |\r
            | \r
            "As nextPrime: n; caller supplies random number gen. rand."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime: n Random: rand]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         nextPrimeTestingWith: primetest = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 n <- 0.\r
                } \r
            | \r
            "Return next prime strictly bigger than receiver, using \r
             primetest (a block) for testing primality."\r
            <= 1 ifTrue: [ ^ 2. ].\r
            n: succ + odd asInteger.   " n = next odd integer."\r
            [primetest value: n]  whileFalse: [ n: n + 2. ].\r
            ^ n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         octalPrintString = ( |\r
            | printStringBase:  8).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         odd = ( |\r
            | even not. "Not not even but even not!").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'number' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         power: exp Mod: m = ( |\r
            | \r
            "Raise receiver to power exp calculating modulus m.\r
             Receiver must be integer, exp must be integer >= 0,\r
             m must be integer >= 1."\r
\r
             exp >= 0 ifFalse: [ error: 'Negative exp in power:Mod:' ].\r
             m   >= 1 ifFalse: [ error: 'Negative modulus in power:mod:' ].\r
             ^ exp reversePower: self Mod: m).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | decimalPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringBase: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 chars.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            "return the string representation of the integer in a given base"\r
            (base > 16) ifTrue: [ error: 'base for printing must <= 16' ].\r
            0 = self ifTrue: [^ '0'].\r
            chars: list copyRemoveAll.\r
            digitListBase: base Do: [|:d|\r
                chars addFirst: ('0123456789abcdef' at: d).\r
            ].\r
            0 > self ifTrue: [chars addFirst: '-'].\r
            r: (mutableString copySize: chars size).\r
            chars do: [|:ch| r at: i Put: ch. i: i + 1].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringBase: b PadWith: padChar ToSize: len = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: printStringBase: b.\r
            s size upTo: len Do: [ s: padChar, s ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPadWith0ToSize: len = ( |\r
            | \r
            printStringPadWith: '0' ToSize: len).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPadWith: padChar ToSize: len = ( |\r
            | \r
            printStringBase: 10 PadWith: padChar ToSize: len).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPrecision: p = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: printString.\r
            p > 0 ifTrue: [\r
                s: s, '.', (mutableString copySize: p FillingWith: '0' first).\r
            ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 factor.\r
                } \r
            | \r
            "Raise to a power; receiver is exponent, argument is base"\r
            compare: 0\r
                IfLess:  [ factor: base inverse ]\r
                Equal:   [ ^ 1 ]\r
                Greater: [ factor: base ].\r
                ^ absoluteValue reversePowerNonNegative: factor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: a Mod: m = ( |\r
            | \r
            = 0 ifTrue: [ ^ 1 ].\r
            odd ifTrue: [ ^ ((pred reversePower: a Mod: m) * a)   %+ m ].\r
                          ^  (half reversePower: a Mod: m) square %+ m).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePowerNonNegative: base = ( |\r
            | \r
            "As reversePower, but assumes receiver is non-negative. Much \r
             faster than simple loop we used to have. Ole Agesen, 10/12/91."\r
            = 0 ifTrue: [ ^ 1 ].\r
            odd ifTrue: [ ^ (pred reversePowerNonNegative: base) * base ].\r
                          ^ (half reversePowerNonNegative: base) square).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         round = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shortIfPossibleHexPrintString = ( |\r
            | \r
            shortIfPossibleHexPrintStringPrefix: '16r').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shortIfPossibleHexPrintStringPrefix: pre = ( |\r
             a.\r
            | \r
            a: absoluteValue.\r
            a <= 9\r
              ifTrue: [ ^ printString ].\r
            (< 0 ifTrue: '-' False: ''), pre, a hexPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: used by square root routine\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         squareRootPrecision = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         truncate = ( |\r
            | self).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'integerIteration' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules integer postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\integerIteration.self
var integerIteration_default = ` '$Revision: 30.2 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         integerIteration = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules integerIteration.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | resend.postFileIn).\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- '$Revision: 30.2 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: block = ( |\r
            | 0    to: pred By:  1 Do: block. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         downTo: end By: step Do: block = ( |\r
            | to: end By: step negate Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         downTo: end Do: block = ( |\r
            | to: end By: -1 Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fComment: Evaluate eb for [0, self).\r
If true is returned, evaluate fb with the element and index,\r
and return the result.  Otherwise, evaluate \`fail\\' and return\r
the result.\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb IfAbsent: fail = ( |\r
            | \r
            do: [|:v. :k|\r
                (eb value: v With: k) ifTrue: [^fb value: v With: k].\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: block = ( |\r
            | pred to: 0    By: -1 Do: block. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end BinarySearchBySignOf: directionBlock IfAbsent: ab = ( |\r
             b <- 0.\r
             t <- 10.\r
            | \r
            b: self.\r
            t: end.\r
            [b <= t] whileTrue: [| m <- 5. |\r
                "invariant: if it exists, the answer lies in [b, t], and b <= t"\r
                m: (b + t) / 2.\r
                0 compare: (directionBlock value: m)\r
                   IfLess: [b: m succ]\r
                    Equal: [^ m]\r
                  Greater: [t: m pred].\r
            ].\r
            ab value: b With: t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fComment: iterate from receiver to end by step intervals, passing in\r
	 the value to the block and executing the block each time\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end By: step Do: block = ( |\r
            | \r
            0 < step ifTrue: [ ^ to: end ByPositive: step Do: block ].\r
            0 > step ifTrue: [ ^ to: end ByNegative: step Do: block ].\r
            error: 'step is zero in to:By:Do: loop').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end ByNegative: step Do: block = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i.\r
                } \r
            | \r
            i: self.\r
            [ i >= end ] whileTrue: [\r
                block value: i With: i.\r
                i: i + step. ].\r
            nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end ByPositive: step Do: block = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i.\r
                } \r
            | \r
            i: self.\r
            [ i <= end ] whileTrue: [\r
                block value: i With: i.\r
                i: i + step. ].\r
            nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end Do: block = ( |\r
            | to: end  By: 1 Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         upTo: end By: step Do: block = ( |\r
            | \r
            to: end predecessor By: step Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         upTo: end Do: block = ( |\r
            | to: end predecessor Do: block).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules integerIteration postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\list.self
var list_default = ` 'Sun-$Revision: 30.11 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         link = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'link' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals link.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         next <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         link = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'link' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits link.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prev <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value <- 'no value'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         list = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals list.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         list = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits list.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'list' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            list).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rep <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         size <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         list = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules list.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         myComment <- 'Circular, doubly-linked list.\\"\r
            \\"and Link nodes of the list.\\"\r
            \\"None of the link code trucks in value slots; it trucks only in prev and next\\'s.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         postFileIn = ( | | 'postFileIn').\r
        } | )\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.11 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'sortedList\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addNextLink: lnk = ( |\r
            | \r
            lnk next: next.\r
            next prev: lnk.\r
            lnk prev: self.\r
            next: lnk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addPrevLink: lnk = ( |\r
            | \r
            lnk prev: prev.\r
            prev next: lnk.\r
            lnk next: self.\r
            prev: lnk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doLinks: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: next.\r
            [head == lnk] whileFalse: [ | saveNextToPermitRemoving |\r
                saveNextToPermitRemoving: lnk next.\r
                b value: lnk.\r
                lnk: saveNextToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doLinksFirst: f Middle: m Last: lst IfEmpty: mt = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            isEmpty ifTrue: [^mt value].\r
            head: next prev.\r
            lnk: next.\r
            f value: lnk.\r
            lnk: lnk next.\r
            head == lnk ifTrue: [^self].\r
            [lnk = prev] whileFalse: [m value: lnk.  lnk: lnk next].\r
            lst value: prev.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirstLink: b IfPresent: found IfAbsent: fail = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            doLinks: [|:lnk|\r
                (b value: lnk) ifTrue: [^found value: lnk With: i].\r
                i: i succ.\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstLink = ( |\r
            | \r
            isEmpty ifTrue: [error: 'first is absent'].\r
            next).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | == next).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastLink = ( |\r
            | \r
            isEmpty ifTrue: [error: 'last is absent'].\r
            prev).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove = ( |\r
            | \r
            isEmpty ifTrue: [^error: 'cannot remove from an empty list'].\r
            prev next: next.\r
            next prev: prev.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | next: self.  prev: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstLink = ( |\r
            | next remove).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLastLink = ( |\r
            | prev remove).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDoLinks: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: prev.\r
            [head == lnk] whileFalse: [ | savePrevToPermitRemoving |\r
                savePrevToPermitRemoving: lnk prev.\r
                b value: lnk.\r
                lnk: savePrevToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withLinks: x Do: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: next.\r
            x do: [|:v. :k.  saveNextToPermitRemoving. |\r
                head == lnk ifTrue: [^self].\r
                saveNextToPermitRemoving: lnk next.\r
                b value: lnk With: v With: lnk With: k.\r
                lnk: saveNextToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withLinks: x ReverseDo: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: prev.\r
            x reverseDo: [|:v. :k.  savePrevToPermitRemoving.  |\r
                head == lnk ifTrue: [^self].\r
                savePrevToPermitRemoving: lnk prev.\r
                b value: lnk With: v With: lnk With: k.\r
                lnk: savePrevToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: elem = ( |\r
            | addLast: elem).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | add: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | \r
            c do: [ | :v | add: v ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAllFirst: c = ( |\r
            | c reverseDo: [ | :v | addFirst: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addFirst: elem = ( |\r
            | \r
            size: size + 1.\r
            rep addNextLink: link copy value: elem.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addLast: elem = ( |\r
            | \r
            size: size + 1.\r
            rep addPrevLink: link copy value: elem.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: coercing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: i IfAbsent: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 count <- 0.\r
                } \r
            | \r
            do: [ | :v |\r
                count = i ifTrue: [ ^ v ].\r
                count: count succ.\r
            ].\r
            b value: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'list'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 new.\r
                } \r
            | \r
            new: copyRemoveAll.\r
            do: [|:v| new addLast: v].\r
            new).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | (clone rep: rep copy) removeAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: block = ( |\r
            | \r
            rep doLinks: [|:lnk| block value: lnk value With: lnk value].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Dave thinks the reason for implementing both \\'do:\\' and\r
           \\'doFirst:Middle:Last:IfEmpty:\\' here may be efficiency.\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst IfEmpty: mt = ( |\r
            | \r
            rep doLinksFirst:  [|:ln| f value: ln value With: ln value]\r
                   Middle: [|:ln| m value: ln value With: ln value]\r
                   Last:   [|:ln| lst value: ln value With: ln value]\r
                   IfEmpty: mt.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         filterBy: filterBlock = ( |\r
            | \r
            rep doLinks: [ |:lnk|\r
                (filterBlock value: lnk value) ifFalse: [\r
                    lnk remove.\r
                    size: size pred.\r
                ].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first = ( |\r
            | rep firstLink value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first: v = ( |\r
            | rep firstLink value: v.  self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstLinkFor: elem IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| elem == lnk value]\r
                      IfPresent: presentBlock\r
                       IfAbsent: absentBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstLinkSatisfying: conditionBlock IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            rep doLinks: [ | :lnk | \r
                (conditionBlock value: lnk) ifTrue: [ ^ presentBlock value: lnk ].\r
            ].\r
            absentBlock value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | first hash ^^ last hash ^^ size hash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified element after the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insert: x AfterElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + 1.\r
                                         lnk addNextLink: link copy value: x.\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified element before the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insert: x BeforeElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + 1.\r
                                         lnk addPrevLink: link copy value: x.\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified elements after the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insertAll: c AfterElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk. newLink. linkToInsertAt|\r
                                  size: size + c size.\r
                                  linkToInsertAt: lnk.\r
                                  c do: [|:x| newLink: link copy value: x.\r
                                              linkToInsertAt addNextLink: newLink.\r
                                              linkToInsertAt: newLink].\r
                                  self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified elements before the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insertAll: c BeforeElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + c size.\r
                                         c do: [|:x| lnk addPrevLink: link copy value: x].\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | rep isEmpty).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last = ( |\r
            | rep lastLink  value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last: v = ( |\r
            | rep  lastLink value: v.  self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( |\r
            | \r
            rep doLinks: [|:lnk| lnk value: (eb value: lnk value)].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: elem IfAbsent: block = ( |\r
            | \r
            firstLinkFor: elem\r
               IfPresent: [|:lnk| lnk remove.\r
                                  ^ size: size pred]\r
                IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | size: 0. rep removeAll. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirst = ( |\r
            | size: size - 1. rep removeFirstLink value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstIfAbsent: ab = ( |\r
            | \r
            isEmpty ifTrue: ab False: [removeFirst]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLast = ( |\r
            | size: size - 1. rep removeLastLink  value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLastIfAbsent: ab = ( |\r
            | \r
            isEmpty ifTrue: ab False: [removeLast]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: block = ( |\r
            | \r
            rep reverseDoLinks: [|:lnk| block value: lnk value With: lnk value].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: x Do: b = ( |\r
            | \r
            rep withLinks: x Do: [|:v1. :v2. :k1. :k2|\r
                b value: v1 value With: v2 With: k1 value With: k2].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: x ReverseDo: b = ( |\r
            | \r
            rep withLinks: x ReverseDo: [|:v1. :v2. :k1. :k2|\r
                b value: v1 value With: v2 With: k1 value With: k2].\r
            self).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'sortedList' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules list postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\nil.self
var nil_default = ` 'Sun-$Revision: 30.8 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: b = ( |\r
            | \r
            ifNil: b IfNotNil: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: nilBlk IfNotNil: notNilBlk = ( |\r
            | notNilBlk value: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNotNil: b = ( |\r
            | \r
            ifNil: [self] IfNotNil: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNotNil: notNilBlk IfNil: nilBlk = ( |\r
            | \r
            ifNil: nilBlk IfNotNil: notNilBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNil = ( |\r
            | ifNil: true IfNotNil: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNotNil = ( |\r
            | isNil not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot'\r
        \r
         nil = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules nil.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.8 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'Category: comparing to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: nilBlk IfNotNil: notNilBlk = ( |\r
            | \r
            nilBlk value: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | 'nil').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'nil' -> ().\r
        } | ) \r
\r
 '-- Side effects'\r
\r
 globals modules nil postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\number.self
var number_default = ` 'Sun-$Revision: 30.14 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot'\r
        \r
         number = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules number.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.14 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         number = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'number' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits number.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: Like modulus, but always returns\r
a positive result (for a positive divisor).\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         %+ a = ( |\r
             r.\r
            | \r
            r: % a.\r
            r >= 0  ifTrue: r False: [a absoluteValue + r]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         absoluteValue = ( |\r
            | >= zero ifTrue: [ self ] False: [ negate ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fCategory: time arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addTime: t = ( |\r
            | t addMsec: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBoolean = ( |\r
            | != zero).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallInteger = ( |\r
            | \r
            asSmallIntegerIfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfPossible = ( |\r
            | asSmallIntegerIfFail: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: shortcuts\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         double = ( |\r
            | * two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: shortcuts\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         half = ( |\r
            | / two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         interpolate: p From: x = ( |\r
            | \r
            "the following is an optimization that avoids coercions. Old version:\r
                     ^ interpolate: p From: x = ((* (1.0 - p)) + (x * p))."\r
            (asFloat * (1.0 - p asFloat)) + (x asFloat * p asFloat)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         inverse = ( |\r
            | 1.0 /= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: Find the smallest non-negative integer m s.t. (power: m) <= a.\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         log: a = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 e <- 1.\r
                }  {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 m <- 0.\r
                } \r
            | \r
            a <= zero ifTrue: [ error: 'log: negative or zero argument'. ].\r
            <= one    ifTrue: [ error: 'log: receiver <= 1'. ].\r
            [ e <= a ] whileTrue: [ e: * e.   m: m +1. ].\r
            ^ m - 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         logBase: b = ( |\r
            | \r
            naturalLog /= b naturalLog).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max: x = ( |\r
            | > x ifTrue: self False: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mean: x = ( |\r
            | ( + x) /~ two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min: x = ( |\r
            | < x ifTrue: self False: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         negate = ( |\r
            | zero - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         one = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedOddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: raise receiver to the a\\'th power\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         power: a = ( |\r
            | a reversePower: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pred = ( |\r
            | predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         predecessor = ( |\r
            | - one).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: a simple recursion benchmark\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         recur = ( |\r
            | > 0 ifTrue: [ pred recur.  pred recur. ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         roundDownTo: modulus = ( |\r
            | \r
            (/- modulus) * modulus).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         roundUpTo: modulus = ( |\r
            | \r
            (/+ modulus) * modulus).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sign = ( |\r
            | compare: zero IfLess: -1 Equal: 0 Greater: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         square = ( |\r
            | * self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         squeakBenchFib = ( |\r
            | \r
             "Handy send-heavy benchmark"\r
            "(result // seconds to run) = approx calls per second"\r
            " | r t |\r
              t _ Time millisecondsToRun: [r _ 26 benchFib].\r
              (r * 1000) // t"\r
            "138000 on a Mac 8100/100"\r
             < 2\r
                    ifTrue: [1] \r
                      False: [( - 1) squeakBenchFib + ( - 2) squeakBenchFib]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         squeakSieveBench = ( |\r
             count.\r
             size = 8190.\r
            | \r
            "Handy bytecode-heavy benchmark"\r
            "(500000 // time to run) = approx bytecodes per second"\r
            "5000000 // (Time millisecondsToRun: [10 benchmark]) * 1000"\r
            "3059000 on a Mac 8100/100"\r
            1 to: self Do:\r
              [|:iter. flags |\r
               count: 0.\r
               flags: vector copySize: size succ FillingWith: true.\r
               1 to: size Do:\r
                 [|:i. |\r
                  (flags at: i) ifTrue:\r
                     [ |prime. k|\r
                       prime: i+1.\r
                       k: i + prime.\r
                       [k <= size] whileTrue:\r
                           [ flags at: k Put: false.\r
                             k: k + prime].\r
                       count: count + 1]]].\r
            count).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: filing out\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fCategory: time arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractTime: t = ( |\r
            | t subtractMsec: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succ = ( |\r
            | successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         successor = ( |\r
            | + one).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sumFrom: start To: end = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 sum.\r
                } \r
            | \r
            sum: self.\r
            start to: end Do: [ | :i | sum: sum + i ].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sumTo: end = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 sum <- 0.\r
                } \r
            | \r
            to: end Do: [ | :i | sum: sum + i ].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         tinySqueakBenchmarks = ( |\r
             n1 <- 1.\r
             n2.\r
             r.\r
             t1.\r
             t2.\r
            | \r
                   "Report the results of running the two tiny Squeak benchmarks.\r
                   ar 9/10/1999: Adjusted to run at least 1 sec to get more stable results"\r
                   "0 tinySqueakBenchmarks"\r
            "Squeak:"\r
                   "On a 600MHz iBook:  59095106 bytecodes/sec; 1841680 sends/sec"\r
                   "On a 292 MHz G3 Mac: 22727272 bytecodes/sec; 984169 sends/sec"\r
                   "On a 400 MHz PII/Win98:  18028169 bytecodes/sec; 1081272 sends/sec"\r
\r
                   [t1:  [n1 squeakSieveBench] realTime.\r
                    t1 < 1000] whileTrue:[n1: n1 * 2]. "Note: #benchmark's runtime is about O(n)"\r
\r
                   n2: 28.\r
                   [t2: [r: n2 squeakBenchFib] realTime.\r
                   t2 < 1000] whileTrue:[n2: n2 + 1]. \r
                   "Note: #benchFib's runtime is about O(k^n),\r
                           where k is the golden number = (1 + 5 sqrt) / 2 = 1.618...."\r
\r
                   (((n1 * 500000) / 1000) / t1) printString, ' Mbytecodes/sec; ',\r
                     ((r / 1000) / t2) printString, ' Msends/sec').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         two = 2.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         zero = 0.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules number postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\rootTraits.self
var rootTraits_default = ` 'Sun-$Revision: 30.7 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         rootTraits = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules rootTraits.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.7 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         clonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'clonable' -> () From: ( |\r
             {} = 'Comment: This is the traits for ordinary objects. Ordinary objects\r
    are mutable and can be copied (cloned). A child should provide\r
    a methods for = and hash if the child is to be stored in a set\r
    or used as the key of a dictionary; the default is for objects to be\r
    compared and hashed using object identity.\\x7fModuleInfo: Creator: mixins clonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         identity = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( |\r
             {} = 'Comment: This mixin behavior says that a = b if and only if a and b are the same\r
    object. This behavior is appropriate for unique objects like small integers,\r
    true, and false.\r
    The messages = and hash are closely related; if one is defined the other\r
    should be, too. This allows the defining object to be stored in\r
    hashtable-based sets and dictionaries.  The following should hold:\r
\r
      (a == b) implies (a = b)\r
      (a = b)  implies (a hash = b hash)\r
\r
    but\r
\r
      (a hash = b hash) does not necessarily imply (a = b).\\x7fModuleInfo: Creator: mixins identity.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | == x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         oddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'oddball' -> () From: ( |\r
             {} = 'Comment: This is the traits for one-of-a-kind objects, such as the object\r
    true. An oddball responds to the copy message by returning itself\r
    and responds to = and hash using identity behavior. Most oddball\r
    objects are accessible by a path originating from the globals\r
    slot of the lobby.\\x7fModuleInfo: Creator: mixins oddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'oddball' -> () From: ( | {\r
         'Comment: return the receiver, not a copy\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordered = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( |\r
             {} = 'Comment: Mixin for objects that wish to provide less-than\\x7fModuleInfo: Creator: mixins ordered.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= x = ( |\r
            | (x < self) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > x = ( |\r
            | ( <= x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= x = ( |\r
            | ( <  x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: x IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            = x ifTrue: eb False: [ < x ifTrue: lb False: gb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: mixins ordered descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < x = ( |\r
            | \r
            'child must implement: "<"\r
             and the binary comparisons will automaticaly work.\r
             (as well as compare:...)\r
             Also to double-dispatch, the child needs to double-dispatch on\r
             "<".  As an optimization, the child may implement other\r
             comparison ops as well').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | 'Am I equal to x?(can mixin mixins identity if desired)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | \r
            'Answer a smallInt such that x = y implies x hash = y hash\r
             (can mixin mixins identity if desired) ').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max: x = ( |\r
            | \r
            > x ifTrue: [self] False: [x]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min: x = ( |\r
            | \r
            < x ifTrue: [self] False: [x]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         unordered = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'unordered' -> () From: ( |\r
             {} = 'Comment: Mixin for objects that have no notion of less-than\\x7fModuleInfo: Creator: mixins unordered.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: mixins unordered descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | 'Am I equal to x?(can mixin mixins identity if desired)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | \r
            'Answer a smallInt such that x = y implies x hash = y hash\r
             (can mixin mixins identity if desired) ').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         clonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits clonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         comparing* = bootstrap stub -> 'mixins' -> 'identity' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'unordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits oddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         comparing* = bootstrap stub -> 'mixins' -> 'identity' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'unordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         orderedClonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits orderedClonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'ordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         orderedOddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits orderedOddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'ordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules rootTraits postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\setAndDictionary.self
var setAndDictionary_default = ` 'Sun-$Revision: 30.19 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: sets\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         set = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'set' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals set.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         emptyMarker = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary emptyMarker.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         emptyMarker = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: When size reaches this, we double # buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         highMark <- 3.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: When size reaches this, we halve # buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         lowMark <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: Never shrink below this number of buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minBuckets <- 4.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: ( vector _Clone: 4 Filler: bootstrap stub -> \\'globals\\'-> \\'set\\' -> \\'emptyMarker\\' -> () )\\x7fVisibility: private'\r
        \r
         myKeys <-  vector _Clone: 4 Filler: bootstrap stub -> 'globals'-> 'set' -> 'emptyMarker' -> () .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         set = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'set' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits set.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'set' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            set).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removedMarker = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary removedMarker.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removedMarker = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: safety mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafeMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary unsafeMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         safety* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         size <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: representation-indep\r
set\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | x equalsSet: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: k = ( |\r
            | at: k Put: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | add: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ | :v | add: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsSet: s = ( |\r
            | sync: [unsafe_equalsSet: s]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If v is absent, add v to the set, and invoke absentActionBlock with v.\r
-- Adam, 6/05\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: v IsAbsentAddAndDo: absentActionBlock = ( |\r
            | \r
            if: v IsPresentDo: [] IfAbsentAddAndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If this set contains v, invoke presentActionBlock with v.\r
If v is absent, add v to the set, and invoke absentActionBlock with v.\r
-- Adam, 6/05\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: v IsPresentDo: presentActionBlock IfAbsentAddAndDo: absentActionBlock = ( |\r
            | \r
                     if: v\r
            IsPresentDo: presentActionBlock\r
            IfAbsentPut: [v]\r
                  AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 c.\r
                } \r
            | c: copy. removeAll. c mapBy: eb Into: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOf: v = ( |\r
            | (includesKey: v) ifTrue: 1 False: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: implementation-independant\r
set or dictionary behavior -- dmu 2/97\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractSetOrDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "Sort the elements for preserving the storestring fixpoint"\r
            unkeyedStoreStringIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_equalsSet: s = ( |\r
            | \r
            == s ifTrue: [^true].   "optimization"\r
            size = s size ifFalse: [^false].\r
            do: [|:v| (s includes: v) ifFalse: [^false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_remove: v IfAbsent: ab = ( |\r
            | removeKey: v IfAbsent: ab).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: dictionary place holders\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         values = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSet values.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         at: i Put: v = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         copySize: n = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: dictionary place holders\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         values: v = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < x = ( |\r
            | error: 'sets and dictionaries are unordered').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            if: k\r
            IsPresentDo: [|:v| v]\r
            IfAbsentDo: [b value: k]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If the specified key is present, return the value associated with it.\r
If it is absent, add the result of the specified block and return it.\r
-- aaa, 2/18/04\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsentPut: blk = ( |\r
            | \r
                     if: k\r
            IsPresentDo: [|:v| v]\r
            IfAbsentPut: blk\r
                  AndDo: [|:v| v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | \r
            if: k IsPresentPut: [v] AndDo: [self]\r
                  IfAbsentPut:  [v] AndDo: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         checkHash = ( |\r
            | \r
            " check hashes; crude approximation"\r
            do: [| :v. :k. |\r
                (\r
                  if: k\r
                  IsPresentDo: [|:vv | v == vv]\r
                  IfAbsentDo: false\r
                ) ifFalse: [error: 'hash changed'].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | \r
            resend.clone resetLock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | sync: [unsafe_copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( |\r
            | \r
            "override to optimize"\r
            (copyRemoveAll desiredMinCapacity: c size) addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | clone removeAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: not sorting\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: x = ( |\r
            | error: 'cannot sort, try asVector sortBy:').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         desiredMinCapacity: s = ( |\r
            | sync: [unsafe_desiredMinCapacity: s]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | sync: [unsafe_do: b]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: comparison mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalityComparisonMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary equalityComparisonMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashElement: e = ( |\r
            | e hash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         is: e1 EqualTo: e2 = ( |\r
            | e1 = e2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: blk = ( |\r
            | if: k IsPresentDo: blk IfAbsentDo: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: presentActionBlock IfAbsentDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If collection contains k invoke presentActionBlock with value at k.\r
If k is absent, add result of evaluating newValueBlock on k,\r
at key k (for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: presentActionBlock IfAbsentPut: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: true\r
                     Put: newValueBlock\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, invoke replacementValueBlock with arg \r
old value and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, invoke absentActionBlock with k.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentPut: replacementValueBlock AndDo: presentActionBlock IfAbsentDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: true\r
                     Put: replacementValueBlock\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, \r
invoke replacementValueBlock with arg old value\r
and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, add result of evaluating newValueBlock at key k \r
(for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentPut: replacementValueBlock AndDo: presentActionBlock IfAbsentPut: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: true\r
                     Put: replacementValueBlock\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: true\r
                     Put: newValueBlock\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | if: k IsPresentDo: true IfAbsentDo: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: objects that cannot be keys\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            "Override in children (such as hash-table-based sets\r
             or dictionaries) that cannot hold particular objects\r
             (like the emptyMarker or removedMarker)."\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: v IfAbsent: fb = ( |\r
            | sync: [ unsafe_remove: v IfAbsent: fb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | sync: [unsafe_removeAll]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirst = ( |\r
            | removeFirstIfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeKey: k = ( |\r
            | removeKey: k\r
            IfAbsent: [error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: safety mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         safeMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'safeMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary safeMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         selectAtRandom: howMany = ( |\r
            | \r
            selectAtRandom: howMany IfFail: [|:e| error: e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         selectAtRandom: howMany IfFail: fb = ( |\r
             r.\r
             x.\r
            | \r
            size < howMany ifTrue: [^ fb value: 'not enough elements'].\r
            x: copy.\r
            r: copyRemoveAll.\r
            howMany do: [|ks. i. k|\r
              ks: x keys asVector.\r
              i: random integer: ks size.\r
              k: keys at: i.\r
              r add: (x at: k) WithKey: k.\r
              x remove: k.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         resetLock = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         sync: b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
            | sync: [ unsafe_with: c Do: b ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: representation-indep\r
set\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         abstractTraits* = bootstrap stub -> 'traits' -> 'abstractSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: i ReplaceKey: k Value: v = ( |\r
            | \r
            myKeys   at: i Put: k.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includes: v = ( |\r
            | \r
            includesKey: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            representationTraits.includesKey: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            representationTraits.invalidKeysDo: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         key: k OrValueAt: i = ( |\r
            | k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         keyAtOrValueAt: i = ( |\r
            | myKeys at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: set or dictionary behavior\r
implemented by a hash table\r
-- dmu 2/97\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableSetOrDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         representationTraits* = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i AddKey: k Value: v = ( |\r
            | \r
            (comparisonTraits is: k EqualTo: v) \r
              ifTrue: [resend.usingHashForOldKeyIfPossible: i AddKey: k Value: v]\r
               False: [add: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v = ( |\r
            | \r
            (comparisonTraits is: k EqualTo: v)\r
                  ifTrue: [resend.usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v]\r
                   False: [remove: k.\r
                              add: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         buckets = ( |\r
            | myKeys size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: There are two notions of size associated with hash tables:\r
 1. The number of buckets. This is a strictly internal\r
    measure. It is not part of the exported interface.\r
 2. The capacity, which is the number of elements that \r
    can be put in the hash table before a growing rehash \r
    is forced. The capacity concept is exported through\r
    the public messages   \\"capacity\\" and \\"desiredMinCapacity:\\".\r
The relationship between capacity and buckets is:\r
    capacity = ((buckets * growLimit) / 100).\r
This value is also cached as \\"highMark\\" for efficiency reasons.\r
A further invariant is that \\"buckets\\" must be a power of 2\r
(for efficiency, so that we can use \\"&&\\" instead of \\"%\\" in\r
the \\"hash:\\" method). Max size without rehash happening.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capacity = ( |\r
            | highMark - 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         comparisonTraits = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         decSize = ( |\r
            | \r
            size: size - 1.\r
            size <= lowMark ifTrue: [resizeTo: buckets/2 max: minBuckets].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         p* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         getValue: valueBlock Arg1: x Arg2: k = ( |\r
             newV.\r
             oldSize.\r
            | \r
            oldSize: size. "cheap check for valueBlock perturbing me"\r
            newV: valueBlock value: x With: k.\r
            size = oldSize ifFalse: [\r
                    error: \r
                             'Cannot use if:... message when\r
                              a Put: block alters receiver; in this case size was ',\r
                              oldSize printString, ' before block and is ',\r
                              size printString, ' after.  Offending block is: ',\r
                              valueBlock printString.\r
            ].\r
            newV).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: The following numbers are performance critical. They determine \r
the space utilization. E.g. a growing hash table will on average\r
be 3*growLimit/4 percent full, whereas a shrinking hash table will\r
be 3*shrinkLimit/2 percent full. Also, growLimit determines worst \r
case expected performance, when inserting into a hash table that\r
is \\"almost at the rehash limit\\". Specifically,\r
    1/(1.0 - growLimit/100.0) \r
probes are expected before an empty bucket is found. \r
When this many percent full, double capacity.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         growLimit = 85.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Because we use && here, the number of buckets\r
in a hash table must be a power of 2.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         hash: x = ( |\r
            | \r
            buckets predecessor && (comparisonTraits hashElement: x)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, \r
invoke replacementValueBlock with arg old value\r
and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, add result of evaluating newValueBlock at key k \r
(for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         if: k IsPresentAnd: doPresentPut Put: replacementValueBlock AndDo: presentActionBlock IfAbsentAnd: doAbsentPut Put: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
            indexOf: k IfPresent:  [|:i. :oldKey| \r
              doPresentPut ifTrue: [|newValue|\r
                newValue: getValue: replacementValueBlock Arg1: (keyAtOrValueAt: i) Arg2: k.\r
                usingHashForOldKeyIfPossible: i ReplaceKey: k Value: newValue.\r
                presentActionBlock value: newValue With: k.\r
              ] False: [\r
                presentActionBlock value: (keyAtOrValueAt: i) With: oldKey.\r
              ].\r
            ] IfAbsent: [|:i|\r
              doAbsentPut ifTrue: [|newValue|\r
                newValue: getValue: newValueBlock Arg1: k Arg2: nil.\r
                usingHashForOldKeyIfPossible: i AddKey: k Value: newValue.\r
                absentActionBlock value: newValue With: k.\r
              ] False: [\r
                absentActionBlock value: k.\r
              ].\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         incSize = ( |\r
            | \r
            size: size + 1.\r
            size >= highMark ifTrue: [resizeTo: 2*buckets].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            indexOf: k IfPresent: true IfAbsent: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Invokes the appropriate block with the index of the key.\r
Try to get rid of removed markers.\r
Return the value of the block.\r
Optimized with Ole\\'s suggestion to have two loops -- Dave 9/92\r
Optimized to use array index checking for detecting when\r
to wrap around -- Ole Agesen, 3/93.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         indexOf: key IfPresent: pb IfAbsent: ab = ( |\r
            | \r
            sync: [ unsafe_indexOf: key IfPresent: pb IfAbsent: ab ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         indexOf: key IfPresent: pb IfAbsent: ab FirstRM: firstRM = ( |\r
             firstWrap <- bootstrap stub -> 'globals' -> 'true' -> ().\r
             i <- 0.\r
            | \r
            i: firstRM + 1.\r
            [|k|\r
                k: (myKeys at: i IfAbsent: [\r
                    firstWrap ifTrue: [firstWrap: false. i: 0. myKeys at: 0] \r
                               False: [^ ab value: firstRM].\r
                ]).\r
                emptyMarker    = k  ifTrue: [^ ab value: firstRM].\r
                       (removedMarker = k) not  \r
                 &&  [ comparisonTraits is: key EqualTo: k]  ifTrue: [\r
                    at: firstRM ReplaceKey: k             Value: (key: k OrValueAt: i).\r
                    at: i       ReplaceKey: removedMarker Value:  nil.\r
                  ^ pb value: firstRM With: k.\r
                ].\r
                i: i + 1.\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            b value: emptyMarker.\r
            b value: removedMarker.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removeAllBuckets: newBuckets = ( |\r
            | \r
            myKeys:     vector copySize: newBuckets FillingWith: emptyMarker.\r
            values:     vector copySize: newBuckets.\r
            "Cache the two marks to save time on critical paths (add,remove)."\r
            lowMark:  (buckets * shrinkLimit) / 100.\r
            highMark: (buckets *   growLimit) / 100.\r
            size: 0.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fComment: Remove an arbitrary element from the set or dictionary.\r
Return the removed element (not the key).\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstIfAbsent: absentBlk = ( |\r
            | \r
            myKeys do: [|:k. :i|\r
                (emptyMarker != k) && [removedMarker != k] ifTrue: [|v|\r
                    v: (keyAtOrValueAt: i).\r
                    myKeys at: i Put: removedMarker.\r
                    values at: i Put: nil.\r
                    decSize.\r
                    ^ v.\r
                ].\r
            ].\r
            absentBlk value: 'no element to remove').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeKey: k IfAbsent: b = ( |\r
            | \r
            indexOf: k IfPresent: [ |:i|\r
                myKeys   at: i Put: removedMarker.\r
                values   at: i Put: nil.\r
                decSize.\r
            ] IfAbsent: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         p* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         resizeTo: newBuckets = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 oldSize <- 0.\r
                }  {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            newBuckets = buckets ifTrue: [^ self].\r
            oldSize: size.\r
            s: clone.\r
            removeAllBuckets: newBuckets.\r
            addAll: s.\r
            "The following test guards against inconsistent hash tables\r
             in which the keys have mutated. The test is not 100% reliable,\r
             but it is a cheap test, compared to the cost of rehashing,\r
             so we may as well do it."\r
            oldSize != size ifTrue: [\r
                s checkHash.\r
                error: 'size error after rehashing - mutating keys?',\r
                       ' (old size=', oldSize printString,\r
                       ', new size=', size    printString, ')'.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: When this many percent full, halve capacity.\r
See commment in growLimit.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         shrinkLimit = 20.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_copy = ( |\r
            | \r
            (clone myKeys: myKeys copy) values: values copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_desiredMinCapacity: s = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 r <- 2.\r
                } \r
            | \r
            0 > s ifTrue: [error: 'negative capacity requested'].\r
            [((growLimit * r) / 100) <= s] whileTrue: [r: 2 * r].\r
            minBuckets: r.    "Must be a power of 2."\r
            resizeTo: minBuckets.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_do: b = ( |\r
            | \r
            isEmpty ifTrue: [^self]. "an optimization"\r
            myKeys do: [ | :k. :i. |\r
                (emptyMarker = k) || [removedMarker = k] ifFalse: [\r
                    b value: (key: k OrValueAt: i) With: k].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Invokes the appropriate block with the index of the key.\r
Try to get rid of removed markers.\r
Return the value of the block.\r
Optimized with Ole\\'s suggestion to have two loops -- Dave 9/92\r
Optimized to use array index checking for detecting when\r
to wrap around -- Ole Agesen, 3/93.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_indexOf: key IfPresent: pb IfAbsent: ab = ( |\r
             firstWrap <- bootstrap stub -> 'globals' -> 'true' -> ().\r
             i <- 0.\r
            | \r
            i: hash: key.\r
            [|k|\r
                k: (myKeys at: i IfAbsent: [\r
                    firstWrap ifTrue: [firstWrap: false. i: 0. myKeys at: 0] \r
                               False: [error: 'I should never get this full!'].\r
                ]).\r
                emptyMarker   = k    ifTrue: [^ ab  value: i].\r
                removedMarker = k    ifTrue: [^ indexOf: key IfPresent: pb \r
                                                  IfAbsent: ab FirstRM: i].\r
                (comparisonTraits is: key EqualTo: k) ifTrue: [^ pb  value: i With: k].\r
                i: i + 1.\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_removeAll = ( |\r
            | removeAllBuckets: minBuckets).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_with: c Do: b = ( |\r
             i <- 0.\r
            | \r
            isEmpty ifTrue: [^ self]. "an optimization"\r
            c do: [ | :v2. :k2. k1. v1 |\r
              [ | :exit. |\r
                i >= myKeys size ifTrue: [^ self].\r
                k1: myKeys at: i.\r
                (emptyMarker = k1) || [removedMarker = k1] ifFalse: [\r
                  v1: key: k1 OrValueAt: i.\r
                  i: i succ.\r
                  exit value.\r
                ].\r
                i: i succ.\r
              ] loopExit.\r
              b value: v1 With: v2 With: k1 With: k2.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i AddKey: k Value: v = ( |\r
            | \r
            at: i ReplaceKey: k Value: v.\r
            incSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v = ( |\r
            | \r
            at: i ReplaceKey: k Value: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'set' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'set'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: dictionaries\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dictionary = bootstrap define: bootstrap stub -> 'globals' -> 'dictionary' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'parent' From:\r
             bootstrap remove: 'prototype' From:\r
             globals set copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals dictionary.\r
\r
CopyDowns:\r
globals set. copy \r
SlotsToOmit: parent prototype.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits dictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'dictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            dictionary).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: ( vector _Clone: 4 Filler: nil )\\x7fVisibility: private'\r
        \r
         values <-  vector _Clone: 4 Filler: nil .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         setAndDictionary = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules setAndDictionary.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         myComment <- 'Common behavior for sets and dictionary implemented via hash tables.\\"\r
\r
            \\"Set implemented with a hash table.\\"\r
            \\"Dictionary implemented with a hash table.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | \r
            set removeAll.\r
            dictionary removeAll.\r
            "resend.postFileIn").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.19 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'orderedDictionary\r
idSetAndDictionary\r
universalSetAndDictionary\r
customizableSetAndDictionary\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sharedDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits sharedDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'sharedDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'sharedDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sharedSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits sharedSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'sharedSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'sharedSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: representation-indep\r
dictionary\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | x equalsDictionary: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: a = ( |\r
            | at: a key Put: a value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ | :v. :k. | at: k Put: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsDictionary: s = ( |\r
            | sync: [unsafe_equalsDictionary: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringKey: k = ( |\r
            | (k printStringSize: 20), '->').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedDo: b = ( |\r
            | \r
            keys asVector sortedDo: [|:n| b value: (at: n) With: n].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "Sort the elements for preserving the storestring fixpoint"\r
            keyedStoreStringIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_equalsDictionary: s = ( |\r
            | \r
            == s ifTrue: [^true].   "optimization"\r
            size = s size ifFalse: [^false].\r
            do: [ |:v. :k| (s at: k IfAbsent: [^false]) = v ifFalse: [^false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_remove: v IfAbsent: ab = ( |\r
            | \r
            removeKey: keyOf: v IfAbsent: [^ ab value]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDictionary = ( |\r
            | \r
            dictionary copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSet = ( |\r
            | \r
            set copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSet = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            prependIntoGrowable: set  By: [|:r. :e| r add:      e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'dictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: representation-indep\r
dictionary\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         abstractTraits* = bootstrap stub -> 'traits' -> 'abstractDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: i ReplaceKey: k Value: v = ( |\r
            | \r
            myKeys   at: i Put: k.\r
            values   at: i Put: v.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'dictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            representationTraits.includesKey: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            representationTraits.invalidKeysDo: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         key: k OrValueAt: i = ( |\r
            | values at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         keyAtOrValueAt: i = ( |\r
            | values at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         representationTraits* = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'sharedDictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'sharedSet'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableSet' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'orderedDictionary' From: 'core'\r
 bootstrap read: 'idSetAndDictionary' From: 'core'\r
 bootstrap read: 'universalSetAndDictionary' From: 'core'\r
 bootstrap read: 'customizableSetAndDictionary' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules setAndDictionary postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\smallInt.self
var smallInt_default = ` 'Sun-$Revision: 30.12 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: largest small integer\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         maxSmallInt = 536870911.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: smallest small integer\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         minSmallInt = -536870912.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         smallInt = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules smallInt.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.12 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- 'smallIntTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         smallInt = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits smallInt.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != a = ( |\r
            | asSmallInteger _IntNE: a IfFail: [(= a) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         % a = ( |\r
            | \r
             asSmallInteger _IntMod: a IfFail: [| :error. :name. |\r
            "Return receiver a receiver. Obeys identity: a%b = a - (b * a/b)."\r
               ('badTypeError' == error) ifTrue: [\r
                   " use double dispatching "\r
                   a moduloSmallInteger: asSmallInteger ] False: [\r
               ('overflowError' == error) ifTrue: [\r
                   " retry after coercing to bigInts "\r
                   asBigInteger % a asBigInteger ] False: [\r
               primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise and\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && a = ( |\r
            | asSmallInteger _IntAnd: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         * a = ( |\r
            | asSmallInteger _IntMul: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a multiplySmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger * a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         + a = ( |\r
            | asSmallInteger _IntAdd: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a addSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger + a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         +> a = ( |\r
            | asSmallInteger _IntArithmeticShiftRight: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         - a = ( |\r
            | asSmallInteger _IntSub: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a subtractSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger - a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: Integer division according to:\r
| a/b |  =  |a| / |b|\r
and\r
|a| <=  | a/b | * |b|  <  |a| + |b|\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         / a = ( |\r
            | asSmallInteger _IntDiv: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a divideSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger / a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < a = ( |\r
            | asSmallInteger _IntLT: a IfFail: [\r
            a reverseLessThanSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <+ a = ( |\r
            | asSmallInteger _IntArithmeticShiftLeft:  a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         << a = ( |\r
            | asSmallInteger _IntLogicalShiftLeft:     a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= a = ( |\r
            | asSmallInteger _IntLE: a IfFail: [\r
            a reverseLessThanOrEqualSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = a = ( |\r
            | asSmallInteger _IntEQ: a IfFail: [\r
            a equalsSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > a = ( |\r
            | asSmallInteger _IntGT: a IfFail: [\r
            a reverseGreaterThanSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= a = ( |\r
            | asSmallInteger _IntGE: a IfFail: [\r
            a reverseGreaterThanOrEqualSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >> a = ( |\r
            | asSmallInteger _IntLogicalShiftRight:    a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise xor\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ a = ( |\r
            | asSmallInteger _IntXor: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         addBigInteger: a = ( |\r
            | a + asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         addFloat: a = ( |\r
            | a + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addSmallInteger: a = ( |\r
            | a + asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | bigInt fromInt: asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByte = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | asSmallInteger _IntAsFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fComment: A smallInt is also an int32, so\r
this coercion is easy!\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInt32 = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bitSize = ( |\r
            | typeSizes bitSize:  'self_int').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteSize = ( |\r
            | typeSizes byteSize: 'self_int').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         compareBigInteger: a IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            asBigInteger compare: a asBigInteger \r
                IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise complement\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         complement = ( |\r
            | -1 - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         divideBigInteger: a = ( |\r
            | a / asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         divideFloat: a = ( |\r
            | a / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         divideSmallInteger: a = ( |\r
            | a / asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: a = ( |\r
            | asBigInteger = a asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         equalsFloat: a = ( |\r
            | a = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsSmallInteger: a = ( |\r
            | a = asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the contents of the bitfield at the given offset. The mask argument\r
is a right-justified mask for the bitfield (i.e., for a bitfield of size N,\r
the mask is an integer whose N least significant bits are one and whose\r
remaining bits are zero).\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getBitFieldOffset: offset Mask: mask = ( |\r
            | \r
            (>> offset) && mask).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return true if the bit at the given offset in the receiver\r
is one, false if it is zero.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getFlagOffset: offset = ( |\r
            | \r
            ((>> offset) && 1) = 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         moduloBigInteger: a = ( |\r
            | a % asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         moduloFloat: a = ( |\r
            | a % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         moduloSmallInteger: a = ( |\r
            | a % asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         multiplyBigInteger: a = ( |\r
            | a * asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         multiplyFloat: a = ( |\r
            | a * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         multiplySmallInteger: a = ( |\r
            | a * asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         numberOfOnes = ( |\r
            | \r
            = 0 ifTrue: [^ 0].\r
            < 0 ifTrue: [^ bitSize - complement numberOfOnes].\r
              (&& 1)  + (+> 1) numberOfOnes).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'integer' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanFloat: a = ( |\r
            | a > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanOrEqualFloat: a = ( |\r
            | a >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanOrEqualSmallInteger: a = ( |\r
            | a >= asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanSmallInteger: a = ( |\r
            | a > asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseLessThanFloat: a = ( |\r
            | a < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseLessThanOrEqualFloat: a = ( |\r
            | a <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanOrEqualSmallInteger: a = ( |\r
            | a <= asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanSmallInteger: a = ( |\r
            | a < asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the result of setting the specified bitfield of the receiver to\r
the given value. The low-order bit of the bitfield is offset bits from\r
the LSB of the receiver. The mask argument is a right-justified mask\r
for the bitfield as described in getBitField:Mask:.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         setBitFieldOffset: offset Mask: mask Value: value = ( |\r
             maskedValue.\r
            | \r
\r
            maskedValue: mask && value asInteger.\r
            (value = maskedValue) ifFalse: [\r
                error: 'attempting to assign a value too large for given bit field'.\r
            ].\r
            (&& (mask << offset) complement) || (maskedValue << offset)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the result of setting the bit at the given\r
offset in the receiver to 1 if the given boolean is\r
true or 0 if the given boolean is false.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         setFlagOffset: offset To: aBoolean = ( |\r
            | \r
            aBoolean\r
                ifTrue: [ || (1 << offset) ]\r
                 False: [ && (1 << offset) complement ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         subtractBigInteger: a = ( |\r
            | a - asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         subtractFloat: a = ( |\r
            | a - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractSmallInteger: a = ( |\r
            | a - asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise or\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || a = ( |\r
            | asSmallInteger _IntOr:  a asSmallInteger).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'smallIntTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules smallInt postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\string.self
var string_default = ` 'Sun-$Revision: 30.23 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         highestPrintableChar = '~'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: characters\\x7fComment: random needs these:\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lowestPrintableChar = ' '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         string = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules string.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         myComment <- 'Inheritance hierarchy of strings:\r
\r
              string\r
                immutableString\r
                  canonicalString\r
                mutableString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | \r
            traits canonicalString _RemoveSlot: 'print' IfFail: [].\r
            '' initializeAscii.\r
            '' initializeCachedStoreCharacters.\r
            "resend.postFileIn").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.23 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- 'stringTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableString = bootstrap define: bootstrap stub -> 'globals' -> 'mutableString' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'parent' From:\r
             globals byteVector copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'mutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals mutableString.\r
\r
CopyDowns:\r
globals byteVector. copy \r
SlotsToOmit: parent.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits mutableString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Iterate over the elements\\' integer values\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bytesDo: aBlock = ( |\r
            | \r
            do: aBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits canonicalString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fComment: optimization: use == to speed up the following:\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = s = ( |\r
            | == s ifTrue: true False: [ s equalsCanonicalString: self ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalize = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsCanonicalString: s = ( |\r
            | == s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCanonical = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrefixOf: s = ( |\r
            | == s ifTrue: true False: [ resend.isPrefixOf: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isSuffixOf: s = ( |\r
            | == s ifTrue: true False: [ resend.isSuffixOf: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         immutableString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits immutableString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'immutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index PutByte: byte IfAbsent: block = ( |\r
            | immutableError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMutable = ( |\r
            | \r
            (mutableString copySize: size) fillFrom: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: len FillingWith: filler = ( |\r
            | \r
            "this returns a mutable version"\r
            (mutableString copySize: len FillingWith: filler) fillFrom: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         immutableError = ( |\r
            | error: 'cannot modify an immutable string').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         string = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'string' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototypeForCopying = bootstrap stub -> 'globals' -> 'mutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | byteVector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMutable = ( |\r
            | copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: len FillingWith: filler = ( |\r
            | \r
            cloneSize: len FillingWith: filler asByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'Comment: You would think this would be true, but\r
the machinery does not exist to file in something like:\r
\\'abc\\' copyMutable\r
when nothing is filed in yet. -- dmu 4/1\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isImmutableForFilingOut = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'string' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 f.\r
                } \r
            | \r
            isEmpty ifTrue: [^ 'mutableString'].\r
            f: first.\r
            findFirst:  [|:c| c != f]\r
            IfPresent:  [ (resend.storeStringIfFail: fb), ' copyMutable']\r
             IfAbsent:  ['mutableString copySize: ', size storeString,\r
                         ' FillingWith: ', first storeString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = ( |\r
            | mutableString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | asInteger asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByte = ( |\r
            | asByteFor: 'asByte').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         asByteFor: op = ( |\r
            | \r
            1 = size ifFalse: [\r
                error: op, ' only works on strings of size 1, but I',\r
                    ' (', self, ') have size ', size printString.\r
            ].\r
            firstByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asEscapeSequence = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 escapeCodes = 'nr\\\\tfvba\\"\\'?'.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 escapees = '\r
\r
\\\\	\\f\\v\\b\\a\\"\\'?'.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r <- ''.\r
                } \r
            | \r
\r
            "return escape sequence for the string"\r
            do: [| :c. | \r
                r: r, '\\\\', [|:exit|\r
                    escapeCodes at: escapees keyAt: c IfAbsent: [\r
                        exit value: 'x', (\r
                                 c asByte printStringBase: 16 \r
                                                  PadWith: '0' \r
                                                   ToSize: 2\r
                        ) \r
                    ].\r
                ]  exitValue.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | \r
            asFloatIfFail: [|:e| 'error, not a float: ', e printString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloatIfFail: fb = ( |\r
             r.\r
            | \r
            r: evalIfFail: [ |:e| ^ fb value: e].\r
            (reflect: r) isReflecteeFloat ifFalse: [ ^ fb value: self].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | asIntegerIfFail: [ error: 'not a number' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asIntegerIfFail: b = ( |\r
            | \r
            asIntegerParseWith: [ | :n. :digit. |\r
                digit isDigit ifFalse: [ ^ b value ].\r
                (n * 10) + (digit asByte - '0' asByte). ]\r
              IfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         asIntegerParseWith: block IfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 n <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 neg.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start.\r
                } \r
            | \r
            = '' ifTrue: [^fb value].\r
            first = '-' ifTrue: [ neg: true.  start: 1. ] \r
                         False: [ neg: false. start: 0. ].\r
            start upTo: size Do: [ | :i | n: block value: n With: (at: i) ].\r
            neg ifTrue: [ n negate ] False: [ n ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSelector = ( |\r
            | selector copyStr: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing as a slot\\x7fComment: parses slot names & initializers,\r
returns mirror containing slot(s)\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSlotIfFail: block = ( |\r
             postfix = '\r
|'.\r
             prefix = '|\r
'.\r
            | \r
            prefix, self, postfix parseObjectBodyIfFail: [ |:e|\r
              e start y = 0  ifTrue: [error: 'could not parse prefix'].\r
              e start: e start x @ e start y pred.\r
              block value: e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallInteger = ( |\r
            | asInteger asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | \r
            (asIntegerIfFail: [|:e| ^ fb value: e])\r
              asSmallIntegerIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at characters\r
in separatorsCollection.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByCharactersIn: separatorsCollection = ( |\r
             separatorsSet.\r
            | \r
            separatorsSet: separatorsCollection asSet.\r
            asTokensSeparatedByCharactersSatisfying: [|:c| separatorsSet includes: c]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at characters\r
for which aBlock returns true.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByCharactersSatisfying: aBlock = ( |\r
            | \r
            asTokensSeparatedByItemsSatisfying: aBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedBySubstring: s = ( |\r
             i.\r
             l.\r
             p.\r
            | \r
            l: sequence copyRemoveAll.\r
            l add: 0.\r
            i: 0.\r
            [i < size] whileTrue: [\r
              findSubstring: s\r
                 StartingAt: i\r
                  IfPresent: [|:in| l add: in. i: in + 1]\r
                   IfAbsent: [i: size]].\r
            l add: size. \r
            p: sequence copyRemoveAll.\r
            p add: (copyFrom: 0 UpTo: (l at: 1)).\r
            i: 1.\r
            [i < (l size - 1)] whileTrue: [\r
              p add: (copyFrom: (l at: i) + s size UpTo: (l at: i + 1)).\r
              i: i + 1].\r
            p).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at spaces,\r
tabs, newlines, or carriage returns.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByWhiteSpace = ( |\r
             whiteSpace = ' 	\r
\r
'.\r
            | \r
            asTokensSeparatedByCharactersIn: whiteSpace).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual words in this string. This\r
is different from asTokensSeparatedByWhiteSpace because\r
some non-whitespace characters (like . and _) are still\r
considered to be word separators.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asWords = ( |\r
            | \r
            asTokensSeparatedByCharactersSatisfying: [|:c| c isWordSeparator]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         ascii = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fComment: evaluate me,\r
context is the receiver (mirror)\r
aResultReporter gets sent\r
  either succeededReturning: returnValue\r
  or     syntaxError: errObject\r
  or     failedInProcess: aProcess\r
-- Ungar, 12/24/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asyncEvalObjectBodyInContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
            | \r
            "spawn a process to evaluate the expression"\r
            scheduler isRunning ifFalse: [\r
              "ugh! need for intialization of ui2Button scripts"\r
              ^ riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter.\r
            ].\r
            (message copy receiver: self       \r
                          Selector: 'evalObjectBodyInContext:Prefix:Postfix:ReportingTo:'\r
                          With: context With: pre With: post With: aResultReporter\r
            ) forkForBirthEvent: aResultReporter event).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asyncEvalObjectBodyInContext: context ReportingTo: aResultReporter = ( |\r
            | asyncEvalObjectBodyInContext: context Prefix: '' Postfix: ''ReportingTo: aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: accessing\\x7fComment: these take and return singleton string objects\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: b = ( |\r
            | \r
            (byteAt: index IfAbsent: [|:e| ^ b value: e]) asCharacter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: b = ( |\r
            | \r
            at: index PutByte: value asByte IfAbsent: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         breakOnFirstSubstring: s = ( |\r
            | \r
            findSubstring: s\r
               StartingAt: 0\r
                IfPresent: [|:in| (list copyRemoveAll add: (copyFrom: 0 UpTo: in))\r
                                               add: (copyFrom: in + 1 UpTo: size)]\r
                 IfAbsent: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Iterate over the elements\\' integer values\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bytesDo: aBlock = ( |\r
            | \r
            firstKey to: lastKey Do: [|:i| aBlock value: (byteAt: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         cachedStoreCharacterSizes = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         cachedStoreCharacters = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalize = ( |\r
            | asString _StringCanonicalize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         capitalizationDifference = -32.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capitalize = ( |\r
            | \r
            isEmpty ifTrue: [ ^ self ].\r
            isUncapitalized ifFalse: self True: [\r
                copyMutable firstByte: firstByte + capitalizationDifference]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capitalizeAll = ( |\r
            | \r
            copyMutable mapBy: [|:c| c isCapitalized ifTrue: c False: [(c asByte + capitalizationDifference) asCharacter]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         charOp: op IsBetween: s1 And: s2 = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 b.\r
                } \r
            | \r
            b: asByteFor: op.\r
            (s1 <= b) && [s2 >= b]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         characterFor: i IfFail: fb = ( |\r
            | ascii at: i IfAbsent: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         controlCharacterDifference = 96.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fComment: copies at most n characters.\r
Places ellipsis at beginning if ellipFraction is 0,\r
end if ellipFraction is 1. -- dmu\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMost: n WithEllipsisAt: ellipFraction = ( |\r
             ellipsis = '...'.\r
             f.\r
             l.\r
             nme.\r
             r.\r
            | \r
            n    <= ellipsis size  ifTrue: [^ellipsis].\r
            size <= n              ifTrue: [^copy].\r
            ellipsis size >= n     ifTrue: [^ellipsis copySize: n].\r
            nme: n - ellipsis size.\r
            f: nme * ellipFraction.\r
            f: f asInteger.\r
            l: nme - f.\r
            (copySize: f), ellipsis, (copyFrom: size - l)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 0.5).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithLeadingEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithTrailingEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyNullTerminated = ( |\r
            | \r
            "Copy and add a trailing '\\0' character,\r
             unless the string already ends in a '\\0'."\r
            isNullTerminated\r
                ifTrue: [ copy ] \r
                 False: [ copySize: size + 1 FillingWith: '\\0' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         defaultTabWidth = 8.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         detabified = ( |\r
            | detabified: defaultTabWidth).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         detabified: tabWidth = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 n.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 newLine <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 ri <- 0.\r
                } \r
            | \r
            n: occurrencesOf: '\\t'.\r
            0 = n  ifTrue: [^self].\r
            r: copySize: size + (tabWidth pred * n).\r
            do: [ | :c. :i. |\r
                '\\t' = c ifFalse: [\r
                    r at: ri Put: c.\r
                    ri: ri succ.\r
                    '\\n' = c ifTrue: [ newLine: ri ].\r
                ] True: [\r
                    tabWidth - ((ri - newLine) % tabWidth) do: [\r
                        r at: ri Put: ' '.\r
                        ri: ri succ.\r
                    ].\r
                ].\r
            ].\r
            ri = r size ifTrue: [ r ] False: [ r copySize: ri ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fComment: must be public! _\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsCanonicalString: s = ( |\r
            | = s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         escapeCharacterForStoreString = ( |\r
            | \r
            " convert one character in a store string "\r
            "Some non-printables appear unescaped for formatting."\r
\r
            = '\\n'           ifTrue: [^ self].   \r
            = '\\t'           ifTrue: [^ self].   \r
\r
            isPrintable not  ifTrue: [^ asEscapeSequence].\r
\r
            "Some printables must be escaped to parse correctly."\r
            'emacsHack \\"'.\r
\r
            = '\\"'           ifTrue: [^ asEscapeSequence].\r
            = '\\''           ifTrue: [^ asEscapeSequence].\r
            = '\\\\'           ifTrue: [^ asEscapeSequence].\r
\r
            self "nothing special").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         escaped = ( |\r
             escapeCodes = 'nr\\\\tfvba\\"\\'?'.\r
             escapees = '\r
\r
\\\\	\\f\\v\\b\\a\\"\\'?'.\r
             r <- ''.\r
            | \r
\r
            "return escape sequence for the string"\r
            do: [| :c | \r
                (escapees includes: c) ifTrue: [\r
                    r: r, '\\\\', (escapeCodes at: (escapees keyAt: c)).\r
                ] False: [\r
                    r: r, c.\r
                ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         eval = ( |\r
            | \r
            evalIfFail: [|:e| error: 'couldn\\'t parse: ', e printString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalIfFail: block = ( |\r
            | \r
            evalInContext: (reflect: lobby) FileName: '<eval>' IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalInContext: c FileName: name = ( |\r
            | \r
            evalInContext: c FileName: name\r
                   IfFail: [|:e| error: 'couldn\\'t parse: ', e printString ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalInContext: ctxt FileName: name IfFail: block = ( |\r
             m.\r
            | \r
            m: parseObjectBodyFileName: name IfFail: [ | :e | ^ block value: e ].\r
            m isReflecteeMethod ifTrue: [ ctxt evaluate: m ]\r
                                 False: [ m reflectee ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalObjectBodyInContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
             p.\r
            | \r
            scheduler isRunning ifFalse: [\r
              ^ riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter.\r
            ].\r
            p: process copySend: \r
              message copy receiver: self\r
                           Selector: 'riskyEvalObjBodyContext:Prefix:Postfix:ReportingTo:'\r
                           With: context With: pre With: post With: aResultReporter.\r
            p causeOfBirth: self.\r
            p resume waitForSuspension.\r
            p causeOfDeath = 'terminated'\r
              ifFalse: [ aResultReporter failedInProcess: p ].\r
\r
            aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalObjectBodyInContext: context ReportingTo: aResultReporter = ( |\r
            | \r
            evalObjectBodyInContext: context Prefix: '' Postfix: ''ReportingTo: aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = ' '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstByte = ( |\r
            | byteAt: firstKey).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstByte: b = ( |\r
            | at: firstKey PutByte: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: lines\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstLine = ( |\r
            | \r
            do: [|:c. :i| c isLineBreak ifTrue: [^ copyAtMost: i]].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fixLineBreaksForPrinting = ( |\r
            | os fixLineBreaksForPrinting: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatString = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: parsing messages\\x7fComment: Used by UIs to extract\r
a selector from an expression\r
in a method that the user selects.\r
-- Ungar, 12/22/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getSelectorFromExpression = ( |\r
            | \r
            "should use ASTs; this way depends on how parser\r
             orders literals"\r
\r
            "An exception: if the text contains a *,\r
             assume it is for a pattern, do not try to parse it\r
             because you just get a *, very annoyingly -- dmu 11/99"\r
            findFirst: [|:c| '*' = c]  IfPresent: [^ self].\r
\r
            ( parseObjectBodyIfFail: [  "user selected an expression"\r
            "maybe user left off last arg"\r
                ( , ' nothing') parseObjectBodyIfFail: [ \r
                ^ shrinkwrapped]]\r
            ) literals last).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | canonicalize identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexAsInteger = ( |\r
            | \r
            hexAsIntegerIfFail: [ error: 'not a hexadecimal number' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexAsIntegerIfFail: b = ( |\r
            | \r
            asIntegerParseWith: [ | :n. :digit. r |\r
                digit isDigit ifTrue: [\r
                    r: (digit asByte - '0' asByte).\r
                ] False: [\r
                    ('a' <= digit) && [digit <= 'f'] ifTrue: [\r
                    r: 10 + (digit asByte - 'a' asByte).\r
                ] False: [\r
                    ('A' <= digit) && [digit <= 'F'] ifTrue: [\r
                    r: 10 + (digit asByte - 'A' asByte).\r
                ] False: [\r
                    ^ b value.\r
                ]]].\r
                (n * 16) + r ]\r
              IfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: Indent the receiver string by given number of\r
whitespaces. Indents all lines of the string,\r
except empty lines.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         indent: amount = ( |\r
             i <- 0.\r
             indentStr <- ''.\r
             j <- 0.\r
             lim <- 0.\r
             res <- ''.\r
            | \r
            (0 = amount) || [= ''] ifTrue: [^ self].\r
            indentStr: ('' copySize: amount).\r
            lim: size.\r
            [i < lim] whileTrue: [\r
                j: i.\r
                [(j < lim) && ['\\n' != (at: j)]] whileTrue: [\r
                    j: 1 + j.\r
                ].\r
                i = j ifTrue: [\r
                    res: res & '\\n'.   "Don't indent empty lines."\r
                ] False: [\r
                    res: res & indentStr & (copyFrom: i UpTo: j).\r
                    j != lim ifTrue: [res: res & '\\n'].\r
                ].\r
                i: 1 + j.\r
            ].\r
            res flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         initializeAscii = ( |\r
            | \r
            ascii mapBy: [|:v. :i|\r
                (mutableString copySize: 1 FillingWith: i) canonicalize\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         initializeCachedStoreCharacters = ( |\r
            | \r
            cachedStoreCharacters mapBy: [|:v. :i| \r
                i asCharacter escapeCharacterForStoreString.\r
            ].\r
            cachedStoreCharacterSizes mapBy: [|:v. :i|\r
                (cachedStoreCharacters at: i) size\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isAllWhiteSpace = ( |\r
            | \r
            allSatisfy: [|:v| whiteSpace includes: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCanonical = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCapitalized = ( |\r
            | first isUpperCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isControlCharacter = ( |\r
            | \r
            charOp: 'isControlCharacter' IsBetween: minControlCharByte And: maxControlCharByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isDigit = ( |\r
            | \r
            charOp: 'isDigit' IsBetween: minDigitByte And: maxDigitByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLetter = ( |\r
            | isUpperCase || isLowerCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLineBreak = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 b.\r
                } \r
            | \r
            b: asByteFor: 'isLineBreak'.\r
            (b = '\\r' asByte) ||[b = '\\n' asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLowerCase = ( |\r
            | \r
            charOp: 'isLowerCase' IsBetween: minLCByte And: maxLCByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNullTerminated = ( |\r
            | nonEmpty && [last = '\\0']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrintable = ( |\r
            | \r
            charOp: 'isPrintable' IsBetween: minPrintableByte \r
                And: maxPrintableByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isUncapitalized = ( |\r
            | first isLowerCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isUpperCase = ( |\r
            | \r
            charOp: 'isUpperCase' IsBetween: minUCByte And: maxUCByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isVowel = ( |\r
            | 'aeiouAEIOU' includes: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isWordSeparator = ( |\r
            | (isLetter || [isDigit || [= ':']]) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: lines\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastLine = ( |\r
            | \r
            reverseDo: [|:c. :i| c isLineBreak ifTrue: [^ copyFrom: i succ]].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leadingSpaces = ( |\r
            | \r
            findFirst:   [|:v| ' ' != v]\r
              IfPresent: [|:v. :i| i]\r
              IfAbsent:  [size]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leadingWhiteSpace = ( |\r
            | \r
            findFirst: [ | :v | (whiteSpace includes: v) not ]\r
            IfPresent: [ | :v. :i. | i ]\r
             IfAbsent: [ size ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         leftBracket = '\\''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: shrinkwraps left side only\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leftShrinkwrapped = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start <- 0.\r
                } \r
            | \r
            start: leadingWhiteSpace.\r
            start >= size ifTrue: [ '' ] False: [ copyFrom: start ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: matching\\x7fComment: Returns whether the pattern matches the receiver.\r
? and * may be used as wild cards in the pattern to match a\r
single character or a sequence of characters.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         matchesPattern: pattern = ( |\r
            | \r
            matchesPattern: pattern IgnoreCase: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: matching\\x7fComment: Returns whether the pattern matches the receiver.\r
? and * may be used as wild cards in the pattern to match a\r
single character or a sequence of characters.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         matchesPattern: pattern IgnoreCase: case = ( |\r
             c.\r
             index <- 0.\r
             patternIndex <- 0.\r
             patternSize.\r
             patternStartScan.\r
             stringSize.\r
             stringStartScan.\r
             t.\r
            | \r
\r
            stringSize:  size. \r
            patternSize: pattern size.\r
\r
            [patternIndex < patternSize] whileTrue: [\r
              c: pattern at: patternIndex.\r
              patternIndex:  patternIndex succ.\r
              c = '*' ifTrue: [\r
                patternIndex >= patternSize ifTrue: [^true].\r
                stringStartScan: index.\r
                patternStartScan: patternIndex.\r
              ] False: [\r
                index >= stringSize ifTrue: [^false].\r
                t: at: index.\r
                index: index succ.\r
                (t = c) || [(c = '?') || [case && [t capitalize = c capitalize]]] ifTrue: [\r
                  (patternIndex >= patternSize) && [index < stringSize] ifTrue: [\r
                     stringStartScan ifNil: [^false].\r
                     index: index + (patternStartScan - patternIndex) succ.\r
                     patternIndex: patternStartScan.\r
                  ]\r
                ] False: [\r
                  stringStartScan ifNil: [^false].\r
                  index: index + (patternStartScan - patternIndex) succ.\r
                  patternIndex: patternStartScan]]].\r
            index >= stringSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxControlCharByte = 31.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxDigitByte = 57.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxLCByte = 122.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxPrintableByte = 126.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxUCByte = 90.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minControlCharByte = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minDigitByte = 48.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minLCByte = 97.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minPrintableByte = 32.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minUCByte = 65.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         padOnLeft: len = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: self.\r
            len - size do: [ s: ' ', s ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: pad with spaces to make string of length len\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         padOnRight: len = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: self.\r
            len - size do: [ s: s, ' ' ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'byteVector' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseErrorPt = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string parseErrorPt.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fComment: used when adding a prefix\r
to the string to be parsed\r
-- Ungar, 12/25/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         adjustForPrefix: pre Body: body Postfix: post = ( |\r
             nl <- 0.\r
             r.\r
            | \r
            pre do: [|:c| c = '\\n' ifTrue: [nl: nl succ]].\r
            r: copy.\r
            nl > 0   ifTrue: [\r
              r start: start - (0 @ nl).\r
              r end:   end   - (0 @ nl).\r
            ] False: [ \r
              start y = 0  ifTrue: [ r start: start - (pre size @ 0) ].\r
              end   y = 0  ifTrue: [ r   end: end   - (pre size @ 0) ].\r
            ].\r
            case\r
             if: [(r start x min: r start y) < 0] Then: [\r
              r start: 0@0.\r
              r message: 'In prefix: "', pre, '" ', message.\r
              (r end x min: r end y) < 0 ifTrue: [\r
                r end: 0@0.\r
              ].\r
            ] Else: [ "should maybe count nls in string and check for past end" ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'string'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fComment: 0-origin x and y coordinates\r
of end of error\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         end = ( |\r
            | \r
            scannerColumn pred @ scannerLine pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         end: p = ( |\r
            | scannerColumn: p x succ. scannerLine: p y succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         errorColumn <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         errorLine <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error text\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         expecting <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error text\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         message <- 'the prototypical syntax error'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         prematureEOF = ( |\r
            | 'premature end of input' = message).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         printString = ( |\r
            | \r
            message,\r
            (expecting isEmpty ifTrue: '' False: [', expecting: ', expecting ]),\r
            '.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         scannerColumn <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         scannerLine <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fComment: 0-origin x and y coordinates\r
of start of error\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         start = ( |\r
            | \r
            errorColumn pred @ errorLine pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         start: p = ( |\r
            | errorColumn: p x succ. errorLine: p y succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBody = ( |\r
            | \r
            parseObjectBodyIfFail: [ | :err |\r
                error: '<', self, '>  ',\r
                       ' failed & returned: ', err printString ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBodyFileName: name IfFail: block = ( |\r
             errObj.\r
            | \r
            errObj: parseErrorPt copy.\r
            asString\r
              _ParseObjectFileName: name\r
                          ErrorObj: errObj\r
                            IfFail: [|:e|  \r
                'outOfMemoryError' = e ifTrue: [\r
                  memory allocationFailedBytes: size * 2.\r
                  ^parseObjectBodyFileName: name\r
                                    IfFail: block.\r
                ] False: [\r
                  block value: errObj\r
                ]\r
              ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBodyIfFail: block = ( |\r
            | \r
            parseObjectBodyFileName: '<a string>' IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parseObjectIntoPositionTableIfFail: fb = ( |\r
            | \r
             _ParseObjectIntoPositionTableIfFail: [|:e|\r
                    ^ fb value: e.\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pred = ( |\r
            | predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         predecessor = ( |\r
            | ascii at: (asByteFor: 'predecessor') predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         prependAOrAn = ( |\r
            | \r
            (first isVowel ifTrue: [\r
              first = 'u'   ifTrue: [\r
                ( size = 1 )                       ||\r
                ((size >= 2) && [(at: 1) isVowel]) || \r
                ((size >= 3) && [(at: 2) isVowel])  \r
                  ifTrue: 'a '\r
                  False:  'an '\r
              ] False:    'an ' \r
            ] False:      'a '\r
            ), self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fComment: print must be overridden here to avoid endless recursive calls\r
         to printString. The recursion bottoms out by using the _StringPrint\r
         primitive. This leads to a subtle (but desirable) difference between\r
         the expressions \\'myString printString print\\' and \\'myString print\\'.\r
         The first expression prints the string delimiters whereas the\r
         second does not.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         print = ( |\r
            | \r
            scheduler isRunning\r
              ifTrue: [stdout write: fixLineBreaksForPrinting] \r
               False: [asString _StringPrint].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | \r
            leftBracket, self, rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: s = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 bsz.\r
                } \r
            | \r
            bsz: leftBracket size + rightBracket size.\r
            leftBracket,    \r
            (copyAtMostWithEllipsis: (s - bsz  max: 0)), \r
            rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         resultReporter = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string resultReporter.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Comment: Put it up at this level\r
so fork can set it.\r
-- Ungar, 1/11/95\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (nil)\\x7fVisibility: public'\r
        \r
         event.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         failedInProcess: p = ( |\r
            | \r
            p printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         finished = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Category: error reporting\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reportError: errObj Title: t = ( |\r
            | \r
            (t, ': ', errObj printString) printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         started = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         starting = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succeededReturning: result = ( |\r
            | \r
            result printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Category: error reporting\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         syntaxError: err = ( |\r
            | \r
            reportError: err Title: 'Syntax Error').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rightBracket = '\\''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
             mess.\r
             mirr.\r
            | \r
            " parsing may crash process: (e.g.: | snort = 1 / 0 | 3 + 4)"\r
\r
            mirr: (pre, self, post) parseObjectBodyIfFail: [| :err. |\r
            ^  aResultReporter syntaxError: err adjustForPrefix: pre Body: self Postfix: post\r
            ].\r
            aResultReporter succeededReturning:\r
              mirr isReflecteeMethod\r
                ifTrue: [ context evaluate: mirr ]\r
                 False: [ mirr reflectee ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runScript = ( |\r
            | runScriptIfFail: [|:e. :n| error: n, ' error: ', e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runScriptIfFail: fb = ( |\r
            | _RunScriptIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Comment: behavior for performs\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         sendingParent* = bootstrap stub -> 'traits' -> 'sending' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shrinkwrapped = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 stop <- 0.\r
                } \r
            | \r
            start: leadingWhiteSpace.\r
            stop: size - trailingWhiteSpace.\r
            start >= size ifTrue: [ '' ] False: [ copyFrom: start UpTo: stop ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 len <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 outputIndex <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r <- ''.\r
                } \r
            | \r
            " return a string suitable for embedding in a file which will then\r
              parse back to the original string "\r
\r
            false ifTrue: [\r
                "less optimized code:"\r
                do: [|:c | r: r, cachedStoreCharacters at: c asByte. ].\r
                '\\'', r, '\\''.\r
            ].\r
\r
            " use two passes to go faster"\r
            size do: [|:i. | \r
                len: len + (cachedStoreCharacterSizes at: byteAt: i).\r
            ].\r
            r: mutableString copySize: len + 2.\r
            r at: 0 Put: '\\''.\r
            len = size ifTrue: [ "an optimization"\r
                size do: [|:i| r at: i succ PutByte: byteAt: i].\r
            ] False: [\r
                outputIndex: 1.\r
                size do: [|:i. t|\r
                    t: cachedStoreCharacters at: byteAt: i.\r
                    t size do: [|:j|\r
                        r at: outputIndex PutByte: t byteAt: j.\r
                        outputIndex: outputIndex succ.\r
                    ].\r
                ].\r
            ].\r
            r at: r size pred Put: '\\''.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fComment: allow \\'\\' for storeString of empty string, a must for the new transporter\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'storeStringNeeds' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string storeStringNeeds.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succ = ( |\r
            | successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         successor = ( |\r
            | ascii at: (asByteFor: 'successor'  ) successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         trailingWhiteSpace = ( |\r
            | \r
            size pred downTo: 0 Do: [ | :i |\r
                (whiteSpace includes: (at: i)) ifFalse: [ ^ size pred - i ] ].\r
            size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         uncapitalize = ( |\r
            | \r
            isEmpty ifTrue: [ ^ self ].\r
            isCapitalized ifFalse: self True: [\r
                copyMutable firstByte: firstByte - capitalizationDifference]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         uncapitalizeAll = ( |\r
            | \r
            copyMutable mapBy: [|:c| c isCapitalized ifFalse: c True: [(c asByte - capitalizationDifference) asCharacter]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (\\'\\\\t\\\\n\\\\r \\')\\x7fVisibility: private'\r
        \r
         whiteSpace = '\\t\\n\\r '.\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'stringTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules string postFileIn\r
`;

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\test.self
var test_default = "x: 3. x";

// self-raw:D:\DevWork\live-codes\browser-self\ts-port\src\self\self_files\vector.self
var vector_default = ` 'Sun-$Revision: 30.20 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
        \r
         vector = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules vector.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.20 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteVector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"and\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 && b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , arg = ( |\r
            | \r
            " NB: copy proto, not receiver -- otherwise, would create a\r
             string if rcvr is a string (but then the result should be old and\r
             canonicalized, and that's undesirable)"\r
            _ByteVectorConcatenate: arg\r
            Prototype: prototypeForCopying\r
            IfFail: [|:error|\r
                     'outOfMemoryError' == error ifTrue: [\r
                         memory allocationFailedBytes: size + arg size.\r
                         ^_ByteVectorConcatenate: arg\r
                          Prototype: prototypeForCopying\r
                     ].\r
                     resend., arg ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < s = ( |\r
            | -1  = (byteVectorCompare: s IfFail: [^ resend.<  s])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = s = ( |\r
            | 0   = (byteVectorCompare: s IfFail: [^ resend.=  s])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"xor\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 ^^ b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: block = ( |\r
            | \r
            byteAt: index IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: block = ( |\r
            | \r
            at: index PutByte: value IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: index PutByte: value = ( |\r
            | \r
            at: index PutByte: value\r
                     IfAbsent: [error: index printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: index PutByte: value IfAbsent: block = ( |\r
            | \r
            asVMByteVector _ByteAt: index Put: value IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [(index asSmallInteger !== index) ||\r
                 [value asSmallInteger !== value]] ifTrue: [\r
                    ^ asVMByteVector at: index asSmallInteger\r
                                PutByte: value asSmallInteger\r
                               IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            [endianDependentServer].\r
            bigEndianIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            [endianDependentServer].\r
            bool ifTrue: [   _BigEndianSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _BigEndianUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            [endianDependentServer].\r
            bigEndianIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            [endianDependentServer].\r
            bool ifTrue: [\r
                 _BigEndianSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _BigEndianUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         bitwiseOperationWith: x Do: blk = ( |\r
             r.\r
            | \r
            [size = x size] assert.\r
            r: copySize: size.\r
            bytesDo: [|:b1. :i. b2|\r
              b2: x byteAt: i.\r
              r at: i Put: blk value: b1 With: b2 With: i.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteAt: index = ( |\r
            | \r
            byteAt: index IfAbsent: [error: index printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteAt: index IfAbsent: block = ( |\r
            | \r
            asVMByteVector _ByteAt: index IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVMByteVector byteAt: index asSmallInteger IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteVectorCompare: s IfFail: fb = ( |\r
            | _ByteVectorCompare: s IfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index = ( |\r
            | \r
            cFloatDouble: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index IfFail: errBlk = ( |\r
            | \r
            _CFloatDouble: bool At: index IfFail: errBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index Put: aFloat = ( |\r
            | \r
            cFloatDouble: bool At: index Put: aFloat \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index Put: aFloat IfFail: errBlk = ( |\r
            | \r
            _CFloatDouble: bool At: index Put: aFloat IfFail: errBlk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            cIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [   _CSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _CUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            cIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [\r
                 _CSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _CUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Comment: Override clone so that cloning a large byte-vector does the right thing\r
if space overflows. -- dmu 5/04\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | cloneBytesPrim: _ByteSize Filler: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneBytesPrim: n Filler: filler = ( |\r
            | \r
            _CloneBytes: n asSmallInteger Filler: filler IfFail: [|:error|\r
              ('outOfMemoryError' isPrefixOf: error) ifFalse: [\r
                error: error\r
              ] True: [\r
                memory allocationFailedBytes: n.\r
                ^_CloneBytes: n Filler: filler IfFail: raiseError.\r
              ] \r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n FillingWith: filler = ( |\r
            | \r
            asVMByteVector cloneBytesPrim: n Filler: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'byteVector'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: s IfLess: lb Equal: eb Greater: gb = ( | {\r
                 'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            (\r
                byteVectorCompare: s IfFail: [\r
                    ^ resend.compare: s IfLess: lb Equal: eb Greater: gb\r
                ]\r
            ) compare: 0 IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len = ( |\r
            | copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | \r
             _CopyByteRangeDstPos: dstPos Src: srcArray SrcPos: srcPos Length: len IfFail: [ | :error. :name |\r
                ('badTypeError' == error) &&\r
                  [(dstPos asSmallInteger !== dstPos) ||\r
                  [(srcPos asSmallInteger !== srcPos) || \r
                  [ len    asSmallInteger !== len    ]]]  ifTrue: [\r
                   ^ _CopyByteRangeDstPos: dstPos   asSmallInteger\r
                                      Src: srcArray \r
                                   SrcPos: srcPos   asSmallInteger\r
                                   Length: len      asSmallInteger\r
                                   IfFail: errBlk ] False: [\r
                   ^ errBlk value: error With: name\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: x = ( |\r
            | cloneSize: n FillingWith: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copy-down support \\x7fComment: Needed for int32.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize_4 = ( |\r
            | copySize: 4).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copy-down support \\x7fComment: Needed for int64.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize_8 = ( |\r
            | copySize: 8).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         errorMessage = ( |\r
            | _ErrorMessage).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillFrom: c = ( |\r
            | with: c Do: [|:v1. :v2. :k1. :k2| at: k1 Put: v2 asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexPrintString = ( |\r
             r <- ''.\r
             s.\r
            | \r
            bytesDo: [|:b|\r
              s: b hexPrintString.\r
              s: ('00' copySize: 2 - s size), s.\r
              r: r, s.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            littleEndianIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [   _LittleEndianSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _LittleEndianUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            littleEndianIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [\r
                 _LittleEndianSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _LittleEndianUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableIndexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | byteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototypeForCopying = ( |\r
            | \r
            "allows immutable children (strings) to substitute\r
             mutableString"\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( |\r
            | asVMByteVector _ByteSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: unit tests\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unitTests = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector unitTests.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector unitTests parent.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: b = ( |\r
            | \r
            b value ifFalse: [error: 'assertion failure in byteVector unitTests']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: x Equals: y = ( |\r
            | \r
            "This method is useful only because it lets you get at the arguments\r
             very easily in the debugger. -- ads, 2/04"\r
            assert: x = y).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         run = ( |\r
            | \r
            testBitwiseOperations.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'Category: bitwise operations\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testBitwiseOperations = ( |\r
            | \r
            assert: byteVector ^^ byteVector\r
            Equals: byteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector ^^ (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (2 & 6 & 2 & 14 & 2) asByteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector || (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (3 & 7 & 7 & 15 & 11) asByteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector && (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (1 & 1 & 5 & 1 & 9) asByteVector.\r
\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"or\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 || b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         vector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'vector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits vector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: block = ( |\r
            | \r
            asVector _At: index IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVector at: index asSmallInteger IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: block = ( |\r
            | \r
            asVector _At: index Put: value IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVector at: index asSmallInteger Put: value IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: Override clone to give memory the right numbers when space overflows.\r
-- dmu 5/04\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | clonePrim: _Size Filler: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clonePrim: n Filler: filler = ( |\r
            | \r
            _Clone: n Filler: filler IfFail: [|:error|\r
              'outOfMemoryError' == error ifTrue: [\r
                memory allocationFailed: n.\r
                ^_Clone: n Filler: filler\r
              ] False: [\r
                error: error\r
              ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n = ( |\r
            | asVector clonePrim: n Filler: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n FillingWith: filler = ( |\r
            | asVector clonePrim: n Filler: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'vector'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddLast: x = ( |\r
            | (copySize: size succ) at: size Put: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len = ( |\r
            | copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | \r
             _CopyRangeDstPos: dstPos Src: srcArray SrcPos: srcPos Length: len IfFail: [ | :error. :name |\r
                ('badTypeError' == error) &&\r
                  [(dstPos asSmallInteger !== dstPos) ||\r
                  [(srcPos asSmallInteger !== srcPos) || \r
                  [ len    asSmallInteger !== len    ]]]  ifTrue: [\r
                   ^ _CopyRangeDstPos: dstPos   asSmallInteger\r
                                  Src: srcArray \r
                               SrcPos: srcPos   asSmallInteger\r
                               Length: len      asSmallInteger\r
                               IfFail: errBlk ] False: [\r
                   ^ errBlk value: error With: name\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: x = ( |\r
            | cloneSize: n FillingWith: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: For literal vectors, this returns a mirror on the method that the\r
literal vector is a part of; for other vectors this fails.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         methodPointer = ( |\r
            | methodPointerIfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: For literal vectors, this returns a mirror on the method that the\r
literal vector is a part of; for other vectors this fails.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         methodPointerIfFail: b = ( |\r
            | _MethodPointerIfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableIndexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | vector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         randomlyDo: blk = ( |\r
            | \r
            (random permutation: size) do: [|:i| blk value: (at: i) With: i]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( |\r
            | asVector _Size).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules vector postFileIn\r
`;

// src/self/selfFiles.generated.ts
var SELF_FILES = {
  "block.self": block_default,
  "boolean.self": boolean_default,
  "bootstrap.self": bootstrap_default,
  "collection.self": collection_default,
  "collector.self": collector_default,
  "defaultBehavior.self": defaultBehavior_default,
  "float.self": float_default,
  "gui_files/button.self": button_default,
  "gui_files/canvas.self": canvas_default,
  "gui_files/container.self": container_default,
  "gui_files/label.self": label_default,
  "gui_files/mixins_gui_superwidget.self": mixins_gui_superwidget_default,
  "gui_files/mixins_gui_text_widget.self": mixins_gui_text_widget_default,
  "gui_files/scrollableContainer.self": scrollableContainer_default,
  "gui_files/test_example.self": test_example_default,
  "gui_files/textInput.self": textInput_default,
  "gui_files/traits_gui_widget.self": traits_gui_widget_default,
  "indexable.self": indexable_default,
  "integer.self": integer_default,
  "integerIteration.self": integerIteration_default,
  "list.self": list_default,
  "nil.self": nil_default,
  "number.self": number_default,
  "rootTraits.self": rootTraits_default,
  "setAndDictionary.self": setAndDictionary_default,
  "smallInt.self": smallInt_default,
  "string.self": string_default,
  "test.self": test_default,
  "vector.self": vector_default
};

// src/self/selfFiles.ts
var normalizeNewlines = (value) => value.replace(/\r\n?/g, "\n");
var files = /* @__PURE__ */ new Map();
for (const [path, contents] of Object.entries(SELF_FILES)) {
  files.set(path, normalizeNewlines(contents));
}
function normalize(path) {
  return path.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^self_files\//, "");
}
function readSelfFile(path) {
  const key = normalize(path);
  const contents = files.get(key);
  if (contents === void 0) {
    throw new SelfException(formatMessage(Messages.FILE_NOT_FOUND, path));
  }
  return normalizeNewlines(contents);
}
function writeSelfFile(path, contents) {
  files.set(normalize(path), normalizeNewlines(contents));
}
function selfFileNames() {
  return [...files.keys()];
}

// src/self/printer.ts
var SelfObjectPrinter = class _SelfObjectPrinter {
  static instanceValue = null;
  constructor() {
    _SelfObjectPrinter.instanceValue = this;
  }
  static instance() {
    if (!_SelfObjectPrinter.instanceValue) new _SelfObjectPrinter();
    return _SelfObjectPrinter.instanceValue;
  }
  get_object_string(object) {
    return this.constructObjectString(object.asDict([]), 0, 0);
  }
  constructObjectString(objectDict, spaceDepth, objectDepth) {
    if (objectDepth >= CONFIG.MAX_OBJECT_DEPTH) return addColor("<...>", "warn");
    let objectString = addColor(`${objectDict.type}: `, "type") + addColor(this.getIfNonNone("{}", objectDict, "annotation"), "annotation");
    if (CONFIG.USE_ALT_STRING && objectDict.alt_string) return objectString;
    spaceDepth += CONFIG.TAB_SIZE;
    const slots = objectDict.slots;
    let index = 0;
    for (const key of Object.keys(slots)) {
      objectString += "\n" + " ".repeat(spaceDepth);
      if (index >= CONFIG.MAX_LIST_LENGTH) {
        objectString += addColor("...", "warn");
        break;
      }
      objectString += this.constructSlotString(key, slots[key], spaceDepth, objectDepth);
      index += 1;
    }
    objectString += "\n" + " ".repeat(spaceDepth);
    let code;
    if (CONFIG.USE_CODE_STRING && objectDict.code_string) {
      code = `< ${objectDict.code_string} >`;
    } else {
      code = this.getIfNonNone("{}", objectDict, "code");
    }
    code = code.replace(/\s\s+/g, " ");
    if (CONFIG.LIMIT_CODE && code.length > this.getTerminalSize() - spaceDepth) {
      code = `${code.slice(0, this.getTerminalSize() - spaceDepth - 4)}...`;
    }
    objectString += addColor(code, "code");
    if (!code && Object.keys(slots).length === 0) objectString += addColor("<empty>", "warn");
    return objectString;
  }
  constructSlotString(slotName, slotDict, spaceDepth, objectDepth) {
    let annotations = slotDict.annotations.join("-");
    if (annotations) annotations = `'${annotations}' `;
    if (CONFIG.LIMIT_SLOT_ANNOTATIONS && annotations.length > CONFIG.MAX_ANNOTATION_SIZE) {
      annotations = `${annotations.slice(0, CONFIG.MAX_ANNOTATION_SIZE)}...' `;
    }
    if (CONFIG.REMOVE_ANNOTATIONS) annotations = "<> ";
    slotName = `${slotName}${slotDict.is_immutable ? "= " : ". "}`;
    let slotString = addColor(annotations, "annotation") + addColor(slotName, "slot_name");
    const slotObject = slotDict.value;
    if (slotObject && typeof slotObject === "object") {
      if (annotations.length + slotName.length <= this.getTerminalSize()) {
        spaceDepth += annotations.length + slotName.length;
      } else {
        spaceDepth += CONFIG.TAB_SIZE;
        slotString += "\n" + " ".repeat(spaceDepth);
      }
      slotString += this.constructObjectString(slotObject, spaceDepth, objectDepth + 1);
    }
    return slotString;
  }
  static getIfNonNone(template, dict, item, fallback = "") {
    return item in dict && dict[item] !== null && dict[item] !== void 0 ? template.replace("{}", String(dict[item])) : fallback;
  }
  getIfNonNone(template, dict, item, fallback = "") {
    return _SelfObjectPrinter.getIfNonNone(template, dict, item, fallback);
  }
  getTerminalSize() {
    return 120;
  }
  setColor(value) {
    CONFIG.COLOR = value;
  }
};

// src/self/output.ts
var output = "";
function resetOutput() {
  output = "";
}
function writeOutput(text) {
  output += text;
}
function getOutput() {
  return output;
}

// src/self/primitives.ts
function firstArg(argumentList) {
  return Array.isArray(argumentList) ? argumentList[0] : argumentList;
}
function argAt(argumentList, index) {
  if (Array.isArray(argumentList)) return argumentList[index];
  return index === 0 ? argumentList : void 0;
}
function numberValue(value) {
  return typeof value?.getValue === "function" ? value.getValue() : value?.value;
}
function pyMod(x, y) {
  return (x % y + y) % y;
}
function pyModSigned(x, y) {
  if (x < 0 && y > 0 || x > 0 && y < 0) return pyMod(x, y) - y;
  return pyMod(x, y);
}
function pythonRound(value) {
  const floor = Math.floor(value);
  const difference = value - floor;
  if (difference < 0.5) return floor;
  if (difference > 0.5) return floor + 1;
  return floor % 2 === 0 ? floor : floor + 1;
}
var SIGN_BIT = 1 << 29;
var THIRTY_ONES = (1 << 30) - 1;
function to30BitSigned(value) {
  const hasSign = (value & SIGN_BIT) !== 0;
  let result = value & THIRTY_ONES;
  if (hasSign) result += ~THIRTY_ONES;
  return result;
}
function intPrimitive(name, operation, result) {
  return (receiver, argumentList) => {
    const argument = firstArg(argumentList);
    if (!(receiver instanceof SelfInteger) || !(argument instanceof SelfInteger)) {
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument)
      );
    }
    return result(operation(receiver.getValue(), argument.getValue()));
  };
}
function intIfFail(name, base) {
  return (receiver, argumentList) => {
    const argument = argAt(argumentList, 0);
    const ifFail = argAt(argumentList, 1);
    if (!(receiver instanceof SelfInteger) || !(argument instanceof SelfInteger)) {
      if (ifFail instanceof SelfObject) {
        return ifFail.passKeywordMessage("value:With:", [
          new SelfString("badTypeError"),
          new SelfString(name)
        ]);
      }
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument)
      );
    }
    return base(receiver, argumentList);
  };
}
function floatPrimitive(name, operation, result) {
  return (receiver, argumentList) => {
    const argument = firstArg(argumentList);
    if (!(receiver instanceof SelfFloat) || !(argument instanceof SelfFloat || argument instanceof SelfInteger)) {
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument)
      );
    }
    return result(operation(receiver.getValue(), numberValue(argument)));
  };
}
function floatIfFail(name, base) {
  return (receiver, argumentList) => {
    const argument = argAt(argumentList, 0);
    const ifFail = argAt(argumentList, 1);
    if (!(receiver instanceof SelfFloat) || !(argument instanceof SelfFloat || argument instanceof SelfInteger)) {
      if (ifFail instanceof SelfObject) {
        return ifFail.passKeywordMessage("value:With:", [
          new SelfString("badTypeError"),
          new SelfString(name)
        ]);
      }
      throw new SelfException(
        formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, name, receiver, argument)
      );
    }
    return base(receiver, argumentList);
  };
}
function floatNoArg(name, operation) {
  return (receiver) => {
    if (!(receiver instanceof SelfFloat))
      throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, name));
    return new SelfFloat(operation(receiver.getValue()));
  };
}
function floatNoArgIfFail(name, base) {
  return (receiver, argumentList) => {
    if (!(receiver instanceof SelfFloat)) {
      return argAt(argumentList, 0).passKeywordMessage("value:With:", [
        new SelfString("badTypeError"),
        new SelfString(name)
      ]);
    }
    return base(receiver, argumentList);
  };
}
function indexable(receiver) {
  return receiver && Array.isArray(receiver.indexable) ? receiver.indexable : void 0;
}
function cloneWithFiller(receiver, argumentList) {
  const size = numberValue(argAt(argumentList, 0));
  const filler = argAt(argumentList, 1);
  const result = receiver.clone();
  result.indexable = receiver.indexable.slice(0, size);
  while (result.indexable.length < size) result.indexable.push(filler);
  return result;
}
function ifFailWrapper(method, receiver, argumentList, index) {
  try {
    return method(receiver, argumentList);
  } catch (error) {
    if (error instanceof SelfException) {
      return argAt(argumentList, index).passUnaryMessage("value");
    }
    throw error;
  }
}
var nextObjectHash = 1;
var objectHashes = /* @__PURE__ */ new WeakMap();
function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash | 0;
}
function identityHash(receiver) {
  if (receiver instanceof SelfInteger) return receiver.getValue() === -1 ? -2 : receiver.getValue();
  if (receiver instanceof SelfFloat) return receiver.getValue();
  if (receiver instanceof SelfString) return hashString(receiver.getValue());
  if (receiver instanceof SelfObjectVector)
    return hashString(receiver.indexable.map((item) => String(item)).join(","));
  let hash = objectHashes.get(receiver);
  if (hash === void 0) {
    hash = nextObjectHash++;
    objectHashes.set(receiver, hash);
  }
  return hash;
}
function runScript(receiver, argumentList) {
  if (!(receiver instanceof SelfString)) {
    throw new SelfException(
      formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, "_RunScript", receiver, argumentList)
    );
  }
  const contents = readSelfFile(receiver.getValue()).trim();
  const lines = contents.split("\n");
  const interpreter = createInterpreter(SelfLobby.getLobby());
  let current = "";
  let startNewExpression = false;
  let result;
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
function runScriptIfFail(receiver, argumentList) {
  try {
    return runScript(receiver, (argumentList ?? []).slice(0, -1));
  } catch (error) {
    if (error instanceof SelfException && argAt(argumentList, 0) instanceof SelfObject) {
      return argAt(argumentList, 0).passUnaryMessage("value");
    }
    throw error;
  }
}
function getSlotsHelper(slotList) {
  const names = [];
  for (const name of slotList.keys()) {
    if (slotList.get(name).value?.code === null || slotList.get(name).value?.code === void 0) {
      names.push(new SelfString(name));
    }
  }
  const result = createInterpreter(SelfLobby.getLobby()).interpret(
    parse("vector clone")
  );
  result.indexable = names;
  return result;
}
function getMethodSlotsAsVector(receiver) {
  const methods = [];
  for (const name of receiver.slots.keys()) {
    const value = receiver.slots.get(name).value;
    if (value?.code) {
      let fullName = name;
      const argNames = [...value.argSlots.keys()];
      const codeString = value.codeString ?? "";
      const codeSplit = codeString.split("|");
      const messageParts = name.split(":");
      if (!(codeSplit.length > 1 && codeSplit[1].includes(":")) && name[name.length - 1] !== ":" && argNames.length === 1) {
        fullName += " " + argNames[0];
      } else if (argNames.length > 0) {
        fullName = "";
        for (let index = 0; index < messageParts.length - 1; index++) {
          fullName += messageParts[index] + ": " + argNames[index] + " ";
        }
      }
      methods.push(
        new SelfObject({
          slots: /* @__PURE__ */ new Map([
            ["name", new SelfSlot("name", new SelfString(fullName))],
            ["code", new SelfSlot("code", new SelfString(codeString))]
          ])
        })
      );
    }
  }
  const result = createInterpreter(SelfLobby.getLobby()).interpret(
    parse("vector clone")
  );
  result.indexable = methods;
  return result;
}
var primitiveDict2 = /* @__PURE__ */ new Map();
function add(name, fn) {
  primitiveDict2.set(name, fn);
}
var intOperations = [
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
    (x, y) => x / y > 0 ? Math.floor(x / y) : Math.ceil(x / y),
    (value) => new SelfInteger(value)
  ],
  ["_IntMod:", pyModSigned, (value) => new SelfInteger(value)],
  [
    "_IntArithmeticShiftLeft:",
    (x, y) => to30BitSigned(x << (y & 31)),
    (value) => new SelfInteger(value)
  ],
  ["_IntArithmeticShiftRight:", (x, y) => x >> (y & 31), (value) => new SelfInteger(value)],
  [
    "_IntLogicalShiftLeft:",
    (x, y) => to30BitSigned(x << (y & 31)),
    (value) => new SelfInteger(value)
  ],
  [
    "_IntLogicalShiftRight:",
    (x, y) => (x & THIRTY_ONES) >> (y & 31),
    (value) => new SelfInteger(value)
  ],
  ["_IntOr:", (x, y) => x | y, (value) => new SelfInteger(value)],
  ["_IntAnd:", (x, y) => x & y, (value) => new SelfInteger(value)],
  ["_IntXor:", (x, y) => x ^ y, (value) => new SelfInteger(value)]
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
var floatOperations = [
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
  ["_FloatGE:", (x, y) => x >= y, (value) => SelfBoolean(value)]
];
for (const [name, operation, result] of floatOperations) {
  const base = floatPrimitive(name, operation, result);
  add(name, base);
  add(name + "IfFail:", floatIfFail(name, base));
}
var floatNoArgs = [
  ["_FloatCeil", (value) => Math.ceil(value)],
  ["_FloatFloor", (value) => Math.floor(value)],
  ["_FloatRound", (value) => pythonRound(value)],
  ["_FloatTruncate", (value) => Math.trunc(value)]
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
    return firstArg(argumentList).passKeywordMessage("value:With:", [
      new SelfString("badTypeError"),
      new SelfString("_FloatAsInt")
    ]);
  }
  return new SelfInteger(pythonRound(receiver.getValue()));
});
add("_AddSlots:", (receiver, argumentList) => {
  const container = firstArg(argumentList);
  for (const [key, slot] of container.slots) receiver.slots.set(key, slot);
  for (const [key, slot] of container.parentSlots) receiver.parentSlots.set(key, slot);
  if (receiver.guiRepresentation) {
    createInterpreter(SelfLobby.getLobby()).interpret(parse("canvas")).passKeywordMessage("fillOutlinerSlots:Object:", [receiver.guiRepresentation, receiver]);
  }
  return receiver;
});
add("_RemoveSlot:", (receiver, argumentList) => {
  const slotName = firstArg(argumentList).getValue();
  let removed = false;
  if (receiver.slots.has(slotName)) {
    receiver.slots.delete(slotName);
    removed = true;
  } else if (receiver.parentSlots.has(slotName)) {
    receiver.parentSlots.delete(slotName);
    removed = true;
  }
  if (removed && receiver.guiRepresentation) {
    createInterpreter(SelfLobby.getLobby()).interpret(parse("canvas")).passKeywordMessage("fillOutlinerSlots:Object:", [receiver.guiRepresentation, receiver]);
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
        argumentList
      )
    );
  }
  receiver.setSlot(name.getValue(), argAt(argumentList, 1));
  return receiver;
});
add("_Eq:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (receiver.constructor !== argument?.constructor) return SelfBoolean(false);
  if (receiver instanceof SelfInteger) {
    return SelfBoolean(receiver.getValue() === argument.getValue());
  }
  if (receiver instanceof SelfString)
    return SelfBoolean(receiver.toString() === argument.toString());
  if (receiver instanceof SelfFloat)
    return SelfBoolean(receiver.getValue() === argument.getValue());
  return SelfBoolean(receiver === argument);
});
add("_RunScript", runScript);
add("_RunScriptIfFail:", runScriptIfFail);
add("_IdentityHash", (receiver) => new SelfInteger(identityHash(receiver)));
add("_IsStringIfFalse:", (receiver, argumentList) => {
  if (receiver instanceof SelfString) return receiver;
  return firstArg(argumentList).passUnaryMessage("value");
});
add("_Clone", (receiver) => {
  if (receiver instanceof SelfInteger || receiver instanceof SelfFloat || receiver instanceof SelfString)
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
      formatMessage(Messages.INVALID_PRIMITIVE_OPERANDS, "_GetSlot:", receiver, argumentList)
    );
  }
  const slotName = argument.getValue();
  if (receiver.slots.has(slotName)) return receiver.slots.get(slotName).value;
  if (receiver.parentSlots.has(slotName)) return receiver.parentSlots.get(slotName).value;
  const object = new SelfObject();
  object.name = slotName;
  receiver.slots.set(slotName, new SelfSlot(slotName, object));
  return object;
});
add("_CurrentTimeString", () => new SelfString((/* @__PURE__ */ new Date()).toString()));
add("_ThrowError:", (receiver, argumentList) => {
  const argument = firstArg(argumentList);
  if (receiver instanceof SelfString && argument?.getValue?.() === "cannot modify an immutable string") {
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
  const code = firstArg(argumentList).getValue();
  const activation = new SelfObject();
  activation.parentSlots.set("self", new SelfSlot("self", receiver, true));
  return parse(code).interpret(activation);
});
add("_CallMethodByProxy:Arguments:", (receiver, argumentList) => {
  const method = argAt(argumentList, 0).getValue();
  const argumentsValue = argAt(argumentList, 1);
  try {
    return receiver[method](argumentsValue);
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
  return SelfLobby.getLobby().parentSlots.get("globals").value.passUnaryMessage("nil");
});
add("_GetName", (receiver) => new SelfString(receiver.getName()));
add(
  "_Clone:Filler:",
  (receiver, argumentList) => cloneWithFiller(receiver, argumentList)
);
add("_At:", (receiver, argumentList) => {
  const list = indexable(receiver);
  const index = numberValue(firstArg(argumentList));
  return list[index < 0 ? list.length + index : index];
});
add("_At:Put:", (receiver, argumentList) => {
  const list = indexable(receiver);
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
    return firstArg(argumentList).passKeywordMessage("value:With:", [
      new SelfString("badTypeError"),
      new SelfString("_Size")
    ]);
  }
  return new SelfInteger(list.length);
});
add("_CopyRangeDstPos:Src:SrcPos:Length:", (receiver, argumentList) => {
  const destinationPos = numberValue(argAt(argumentList, 0));
  const source = argAt(argumentList, 1);
  const sourcePos = numberValue(argAt(argumentList, 2));
  const length = numberValue(argAt(argumentList, 3));
  receiver.indexable.splice(
    destinationPos,
    length,
    ...source.indexable.slice(sourcePos, sourcePos + length)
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
  const bytes = receiver.indexable;
  return bytes[index < 0 ? bytes.length + index : index];
});
add(
  "_ByteAt:IfFail:",
  (receiver, argumentList) => ifFailWrapper(
    (target, args) => {
      const index = numberValue(firstArg(args));
      if (!(target instanceof SelfByteVector)) {
        throw new SelfException(formatMessage(Messages.BAD_TYPE_ERROR, "_ByteAt:"));
      }
      return target.indexable[index];
    },
    receiver,
    argumentList,
    1
  )
);
add("_ByteAt:Put:", (receiver, argumentList) => {
  const index = numberValue(argAt(argumentList, 0));
  const bytes = receiver.indexable;
  bytes[index < 0 ? bytes.length + index : index] = argAt(argumentList, 1);
  return receiver;
});
add(
  "_ByteAt:Put:IfFail:",
  (receiver, argumentList) => ifFailWrapper(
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
    2
  )
);
add(
  "_CloneBytes:Filler:",
  (receiver, argumentList) => cloneWithFiller(receiver, argumentList)
);
add(
  "_CloneBytes:Filler:IfFail:",
  (receiver, argumentList) => ifFailWrapper(
    (target, args) => cloneWithFiller(target, args),
    receiver,
    argumentList,
    2
  )
);
add("_ByteVectorConcatenate:Prototype:", (receiver, argumentList) => {
  const addToEnd = firstArg(argumentList).indexable;
  const prototype = argAt(argumentList, 1);
  const result = prototype.clone();
  result.indexable = receiver.indexable.concat(addToEnd);
  return result;
});
add(
  "_ByteVectorConcatenate:Prototype:IfFail:",
  (receiver, argumentList) => ifFailWrapper(
    (target, args) => {
      const addToEnd = argAt(args, 0).indexable;
      const prototype = argAt(args, 1);
      const result = prototype.clone();
      result.indexable = target.indexable.concat(addToEnd);
      return result;
    },
    receiver,
    argumentList,
    2
  )
);
add("_ByteVectorCompare:", (receiver, argumentList) => {
  const other = firstArg(argumentList);
  const us = receiver.indexable.map((item) => numberValue(item));
  const them = other.indexable.map((item) => numberValue(item));
  const length = Math.min(us.length, them.length);
  for (let index = 0; index < length; index++) {
    if (us[index] > them[index]) return new SelfInteger(1);
    if (us[index] < them[index]) return new SelfInteger(-1);
  }
  if (us.length > them.length) return new SelfInteger(1);
  if (us.length < them.length) return new SelfInteger(-1);
  return new SelfInteger(0);
});
add(
  "_ByteVectorCompare:IfFail:",
  (receiver, argumentList) => ifFailWrapper(
    (target, args) => {
      const other = firstArg(args);
      const us = target.indexable.map((item) => numberValue(item));
      const them = other.indexable.map((item) => numberValue(item));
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
    1
  )
);
add("_CopyByteRangeDstPos:Src:SrcPos:Length:", (receiver, argumentList) => {
  const destinationPos = numberValue(argAt(argumentList, 0));
  const source = argAt(argumentList, 1);
  const sourcePos = numberValue(argAt(argumentList, 2));
  const length = numberValue(argAt(argumentList, 3));
  receiver.indexable.splice(
    destinationPos,
    length,
    ...source.indexable.slice(sourcePos, sourcePos + length)
  );
  return receiver;
});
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
for (const [name, fn] of Array.from(primitiveDict2.entries())) {
  if (!name.endsWith("IfFail:") && !primitiveDict2.has(name + "IfFail:")) {
    primitiveDict2.set(name + "IfFail:", fn);
  }
}
installPrimitiveDict(primitiveDict2);

// src/self/interpreter.ts
var Interpreter = class {
  lobby;
  constructor(lobby) {
    this.lobby = lobby ?? new SelfLobby();
  }
  interpret(syntaxTree) {
    const activation = new SelfObject();
    activation.parentSlots.set("self", new SelfSlot("self", this.lobby, true));
    activation.declaredCtx = this.lobby;
    return syntaxTree.interpret(activation);
  }
  initializeBootstrap() {
    const parser = new Parser();
    const files2 = [
      "bootstrap",
      "rootTraits",
      "nil",
      "boolean",
      "block",
      "smallInt",
      "integer",
      "defaultBehavior",
      "integerIteration",
      "number",
      "collector",
      "collection",
      "list",
      "vector",
      "indexable",
      "string",
      "float",
      "setAndDictionary",
      "gui_files/mixins_gui_text_widget",
      "gui_files/traits_gui_widget",
      "gui_files/mixins_gui_superwidget",
      "gui_files/canvas",
      "gui_files/button",
      "gui_files/container",
      "gui_files/label",
      "gui_files/textInput",
      "gui_files/scrollableContainer"
    ];
    for (const file of files2) {
      this.interpret(parser.parse(`'self_files/${file}.self' _RunScript.`));
    }
  }
};
setRuntime(
  (source) => new Parser().parse(source),
  (lobby) => new Interpreter(lobby)
);

// src/self/parsingUtils.ts
function convertDAndOEscapesToX(value) {
  const pattern = /\\(d|o)[0-9]{3}/;
  let match = pattern.exec(value);
  while (match) {
    const decimal = match[1] === "d" ? Number.parseInt(match[0].slice(2), 10) : Number.parseInt(match[0].slice(2), 8);
    if (decimal > 255) {
      throw new SelfParsingError(formatMessage(Messages.INVALID_ESCAPE_CHARACTER, match[0]));
    }
    value = value.replace(match[0], "\\x" + decimal.toString(16));
    match = pattern.exec(value);
  }
  return value;
}
function removeBackslashFromBackslashQuestionMark(value) {
  return value.replace(/\\\?/g, "?");
}
function rawStringToNormalString(value) {
  let result = "";
  for (let index = 0; index < value.length; index++) {
    const character = value[index];
    if (character !== "\\") {
      result += character;
      continue;
    }
    const next = value[++index];
    if (next === "x") {
      result += String.fromCharCode(Number.parseInt(value.slice(index + 1, index + 3), 16));
      index += 2;
      continue;
    }
    const map = {
      t: "	",
      b: "\b",
      n: "\n",
      f: "\f",
      r: "\r",
      v: "\v",
      a: "\x07",
      "0": "\0",
      "\\": "\\",
      "'": "'",
      '"': '"',
      "?": "?"
    };
    result += map[next] ?? next;
  }
  return result;
}

// src/index.ts
var SELF_VERSION = "0.1.0";
var SCHEDULER_SOURCE = "lobby _AddSlots: (| scheduler = (| parent* = lobby. isRunning = (| | false) |) |).";
var worldPromise = null;
function bootWorld(options) {
  if (!worldPromise) {
    worldPromise = (async () => {
      options.onProgress?.(0);
      const interpreter = new Interpreter();
      interpreter.initializeBootstrap();
      const parser = new Parser();
      interpreter.interpret(parser.parse(SCHEDULER_SOURCE));
      options.onProgress?.(1);
      return { interpreter, parser, queue: Promise.resolve() };
    })().catch((error) => {
      worldPromise = null;
      throw error;
    });
  }
  return worldPromise;
}
function printable(value) {
  if (value instanceof SelfInteger) return String(value.getValue());
  if (value instanceof SelfFloat) return formatFloat(value.getValue());
  if (value instanceof SelfString) return `'${value.getValue()}'`;
  if (value instanceof SelfTrue) return "true";
  if (value instanceof SelfFalse) return "false";
  try {
    const printed = value.passUnaryMessage("printString");
    if (printed instanceof SelfString) {
      const text = printed.getValue();
      if (text.length <= 160) return text;
    }
  } catch {
  }
  return null;
}
function runOnce(world, code) {
  resetOutput();
  const started = performance.now();
  let result = null;
  let errors = [];
  let exitCode = 0;
  try {
    const value = world.interpreter.interpret(world.parser.parse(code));
    result = printable(value);
  } catch (error) {
    errors = [error instanceof Error ? error.message : String(error)];
    exitCode = 1;
  }
  const output2 = getOutput();
  return {
    stdout: output2,
    stderr: "",
    output: output2,
    errors,
    exitCode,
    result,
    durationMs: Math.round(performance.now() - started)
  };
}
async function createInterpreter2(options = {}) {
  const world = await bootWorld(options);
  let disposed = false;
  return {
    ready: true,
    version: SELF_VERSION,
    run(code, _input) {
      if (disposed) return Promise.reject(new Error("This Self interpreter has been disposed."));
      if (typeof code !== "string") {
        return Promise.reject(new Error("run() needs the Self source as its first argument."));
      }
      const task = world.queue.then(() => runOnce(world, code));
      world.queue = task.catch(() => void 0);
      return task;
    },
    dispose() {
      disposed = true;
    }
  };
}
export {
  AnnotatedList,
  ArgumentSlotNode,
  BinaryMessageNode,
  BinarySlotNode,
  BlockNode,
  COLORS,
  CONFIG,
  CodeNode,
  DataSlotNode,
  FloatNode,
  HeadlessWidget,
  IntegerNode,
  Interpreter,
  KeywordMessageNode,
  KeywordSlotNode,
  Messages,
  Node,
  OBJECT_COLORS,
  ParentSlotNode,
  Parser,
  RegularObjectNode,
  ResendNode,
  SELF_VERSION,
  SelfBoolean,
  SelfButton,
  SelfByteVector,
  SelfCanvas,
  SelfContainer,
  SelfException,
  SelfFalse,
  SelfFloat,
  SelfGUIObject,
  SelfInteger,
  SelfLabel,
  SelfLobby,
  SelfObject,
  SelfObjectPrinter,
  SelfObjectVector,
  SelfParsingError,
  SelfScrollableContainer,
  SelfSlot,
  SelfString,
  SelfTextGUIObject,
  SelfTextInput,
  SelfTrue,
  StringNode,
  UnaryMessageNode,
  addColor,
  convertDAndOEscapesToX,
  createInterpreter2 as createInterpreter,
  formatFloat,
  formatMessage,
  getFirstExpressionIfMethod,
  rawStringToNormalString,
  readSelfFile,
  removeBackslashFromBackslashQuestionMark,
  selfFileNames,
  writeSelfFile
};
