import { CodeNode } from "./ast";
export declare class Parser {
    private tokens;
    private index;
    private source;
    parse(source: string): CodeNode;
    private peek;
    private advance;
    private expect;
    private errorAt;
    private parseCode;
    private parseExpression;
    private parseOperatorChain;
    private parseUnary;
    private parsePrimary;
    private parseKeywordMessage;
    private parseResendKeyword;
    private parseParenthesized;
    private parseObjectAfterPipe;
    private parseSlotList;
    private parseAnnotatedList;
    private parseSlot;
    private parseRegularObject;
    private parseBlock;
}
