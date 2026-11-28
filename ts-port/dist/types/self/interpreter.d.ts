import { SelfLobby } from "./core";
import "./primitives";
export declare class Interpreter {
    lobby: SelfLobby;
    constructor(lobby?: SelfLobby | null);
    interpret(syntaxTree: any): any;
    initializeBootstrap(): void;
}
