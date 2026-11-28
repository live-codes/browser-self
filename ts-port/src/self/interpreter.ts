import { Parser } from "./parser";
import { SelfLobby, SelfObject, SelfSlot } from "./core";
import { setRuntime } from "./runtime";
import "./primitives";

export class Interpreter {
  lobby: SelfLobby;

  constructor(lobby?: SelfLobby | null) {
    this.lobby = lobby ?? new SelfLobby();
  }

  interpret(syntaxTree: any): any {
    const activation = new SelfObject();
    activation.parentSlots.set("self", new SelfSlot("self", this.lobby, true));
    activation.declaredCtx = this.lobby;
    return syntaxTree.interpret(activation);
  }

  initializeBootstrap(): void {
    const parser = new Parser();
    const files = [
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
      "gui_files/scrollableContainer",
    ];
    for (const file of files) {
      this.interpret(parser.parse(`'self_files/${file}.self' _RunScript.`));
    }
  }
}

setRuntime(
  (source) => new Parser().parse(source),
  (lobby) => new Interpreter(lobby as SelfLobby | null),
);
