import { CONFIG, addColor } from "./config";
import type { SelfObject } from "./core";

export class SelfObjectPrinter {
  private static instanceValue: SelfObjectPrinter | null = null;

  constructor() {
    SelfObjectPrinter.instanceValue = this;
  }

  static instance(): SelfObjectPrinter {
    if (!SelfObjectPrinter.instanceValue) new SelfObjectPrinter();
    return SelfObjectPrinter.instanceValue!;
  }

  get_object_string(object: SelfObject): string {
    return this.constructObjectString(object.asDict([]), 0, 0);
  }

  constructObjectString(
    objectDict: Record<string, any>,
    spaceDepth: number,
    objectDepth: number,
  ): string {
    if (objectDepth >= CONFIG.MAX_OBJECT_DEPTH) return addColor("<...>", "warn");

    let objectString =
      addColor(`${objectDict.type}: `, "type") +
      addColor(this.getIfNonNone("{}", objectDict, "annotation"), "annotation");
    if (CONFIG.USE_ALT_STRING && objectDict.alt_string) return objectString;

    spaceDepth += CONFIG.TAB_SIZE;
    const slots = objectDict.slots as Record<string, any>;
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
    let code: string;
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

  constructSlotString(
    slotName: string,
    slotDict: Record<string, any>,
    spaceDepth: number,
    objectDepth: number,
  ): string {
    let annotations = (slotDict.annotations as string[]).join("-");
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

  static getIfNonNone(
    template: string,
    dict: Record<string, any>,
    item: string,
    fallback = "",
  ): string {
    return item in dict && dict[item] !== null && dict[item] !== undefined
      ? template.replace("{}", String(dict[item]))
      : fallback;
  }

  getIfNonNone(template: string, dict: Record<string, any>, item: string, fallback = ""): string {
    return SelfObjectPrinter.getIfNonNone(template, dict, item, fallback);
  }

  getTerminalSize(): number {
    return 120;
  }

  setColor(value: boolean): void {
    CONFIG.COLOR = value;
  }
}
