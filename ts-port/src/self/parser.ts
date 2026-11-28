import { Messages, formatMessage } from "./messages";
import { SelfParsingError } from "./errors";
import {
  AnnotatedList,
  ArgumentSlotNode,
  BinaryMessageNode,
  BinarySlotNode,
  BlockNode,
  CodeNode,
  DataSlotNode,
  FloatNode,
  getFirstExpressionIfMethod,
  IntegerNode,
  KeywordMessageNode,
  KeywordSlotNode,
  Node,
  ParentSlotNode,
  RegularObjectNode,
  ResendNode,
  StringNode,
  UnaryMessageNode,
} from "./ast";

type TokenType =
  | "INTEGER"
  | "LPAREN"
  | "RPAREN"
  | "LBRAC"
  | "RBRAC"
  | "LCBRAC"
  | "RCBRAC"
  | "PIPE"
  | "PERIOD"
  | "LARROW"
  | "EQUAL"
  | "IDENTIFIER"
  | "PARENT_NAME"
  | "SMALL_KEYWORD"
  | "CAP_KEYWORD"
  | "OPERATOR"
  | "COLON"
  | "STRING"
  | "CARET"
  | "DECIMAL"
  | "FLOAT"
  | "INTEGER_WITH_BASE"
  | "RESEND_UNARY"
  | "RESEND_BINARY"
  | "RESEND_KEYWORD"
  | "EOF";

interface Token {
  type: TokenType;
  value: any;
  start: number;
  end: number;
}

const NORMAL_OPERATORS = "!@#$%&*+~\\/?>,;\\\\";
const ALL_OPERATORS = NORMAL_OPERATORS + "=|-^<";

class Lexer {
  private source: string;
  private index = 0;
  private tokens: Token[] = [];

  constructor(source: string) {
    this.source = source;
  }

  tokenize(): Token[] {
    while (this.index < this.source.length) {
      const character = this.source[this.index];
      if (character === " " || character === "\t" || character === "\n" || character === "\r") {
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

      if (
        character === "<" &&
        this.source[this.index + 1] === "-" &&
        !ALL_OPERATORS.includes(this.source[this.index + 2] ?? "")
      ) {
        const token: Token = {
          type: "LARROW",
          value: "<-",
          start: this.index,
          end: this.index + 2,
        };
        this.tokens.push(token);
        this.index += 2;
        continue;
      }

      // Numbers: base integer, exponent float, decimal, integer.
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

      // Resends, parent names, keywords, identifiers (longest first).
      match = /^[a-z_][a-zA-Z0-9_]*\.[a-z_][a-zA-Z0-9_]*:/.exec(rest);
      if (match) {
        const [receiver, message] = match[0].split(".");
        this.tokens.push({
          type: "RESEND_KEYWORD",
          value: [receiver, message],
          start: this.index,
          end: this.index + match[0].length,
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
          end: this.index + match[0].length,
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
          end: this.index + match[0].length,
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

  private single(type: TokenType): void {
    this.tokens.push({
      type,
      value: this.source[this.index],
      start: this.index,
      end: this.index + 1,
    });
    this.index += 1;
  }

  private pushToken(type: TokenType, value: string): void {
    this.tokens.push({ type, value, start: this.index, end: this.index + value.length });
    this.index += value.length;
  }

  private readOperator(): void {
    const start = this.index;
    let end = this.index;
    while (end < this.source.length && ALL_OPERATORS.includes(this.source[end])) end += 1;
    const run = this.source.slice(start, end);
    let type: TokenType;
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

  private readString(): void {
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
        if (next === undefined) throw this.syntaxError("\\");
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
        if ("tbnfrva0\\'\"?".includes(next)) {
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

  private decodeEscape(escape: string): string {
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
    const map: Record<string, string> = {
      t: "\t",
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
      "?": "?",
    };
    return map[first] ?? first;
  }

  private syntaxError(character: string): SelfParsingError {
    return new SelfParsingError(
      formatMessage(Messages.SYNTAX_ERROR_AT_TOKEN, character === null ? "None" : character),
    );
  }
}

export class Parser {
  private tokens: Token[] = [];
  private index = 0;
  private source = "";

  parse(source: string): CodeNode {
    this.source = source;
    this.tokens = new Lexer(source).tokenize();
    this.index = 0;
    const code = this.parseCode(new Set(["EOF"]));
    if (this.peek().type !== "EOF") {
      throw this.errorAt(this.peek());
    }
    code.verifySyntax();
    return code;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.index + offset, this.tokens.length - 1)];
  }

  private advance(): Token {
    const token = this.peek();
    this.index += 1;
    return token;
  }

  private expect(type: TokenType): Token {
    const token = this.peek();
    if (token.type !== type) throw this.errorAt(token);
    this.index += 1;
    return token;
  }

  private errorAt(token: Token): SelfParsingError {
    const value = token.type === "EOF" ? null : token.value;
    return new SelfParsingError(
      formatMessage(Messages.SYNTAX_ERROR_AT_TOKEN, value === null ? "None" : value),
    );
  }

  private parseCode(terminators: Set<TokenType>): CodeNode {
    const expressions: Node[] = [];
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

  private parseExpression(): Node {
    let expression = this.parseUnary();

    // Binary operators: OPERATOR binds tighter than the = / <- message forms.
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

  private parseOperatorChain(expression: Node): Node {
    let current = expression;
    while (this.peek().type === "OPERATOR") {
      const operator = this.advance().value;
      const right = this.parseUnary();
      current = new BinaryMessageNode(current, operator, right);
    }
    return current;
  }

  private parseUnary(): Node {
    let expression = this.parsePrimary();
    while (this.peek().type === "IDENTIFIER") {
      expression = new UnaryMessageNode(expression, this.advance().value);
    }
    return expression;
  }

  private parsePrimary(): Node {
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
          this.parseUnary(),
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

  private parseKeywordMessage(receiver: Node | null): Node {
    const keywords: string[] = [];
    const values: Node[] = [];

    const first = this.expect("SMALL_KEYWORD");
    keywords.push(first.value);
    values.push(this.parseExpression());

    while (this.peek().type === "CAP_KEYWORD") {
      keywords.push(this.advance().value);
      values.push(this.parseExpression());
    }

    return new KeywordMessageNode(receiver, keywords, values);
  }

  private parseResendKeyword(receiver: string, firstKeyword: string): Node {
    const keywords: string[] = [firstKeyword];
    const values: Node[] = [this.parseExpression()];
    while (this.peek().type === "CAP_KEYWORD") {
      keywords.push(this.advance().value);
      values.push(this.parseExpression());
    }
    return new KeywordMessageNode(new ResendNode(receiver), keywords, values);
  }

  private parseParenthesized(): Node {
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

  private parseObjectAfterPipe(): RegularObjectNode {
    const pipeStart = this.peek().start;
    this.expect("PIPE");

    let annotation: StringNode | null = null;
    if (
      this.peek().type === "LCBRAC" &&
      this.peek(1).type === "RCBRAC" &&
      this.peek(2).type === "EQUAL"
    ) {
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
    const code = this.parseCode(new Set(["RPAREN"]));
    const close = this.expect("RPAREN");
    const codeString = this.source.slice(pipeStart, close.start);
    void codeStart;
    return new RegularObjectNode(slots, code, annotation, codeString);
  }

  private parseSlotList(terminator: "PIPE" | "RCBRAC"): Node[] {
    const slots: Node[] = [];
    while (this.peek().type !== terminator) {
      if (this.peek().type === "EOF") throw this.errorAt(this.peek());
      if (this.peek().type === "LCBRAC") {
        slots.push(this.parseAnnotatedList());
        // Annotated lists may be concatenated without a period.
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

  private parseAnnotatedList(): AnnotatedList {
    this.expect("LCBRAC");
    const annotation = new StringNode(this.expect("STRING").value);
    const slots = this.parseSlotList("RCBRAC");
    this.expect("RCBRAC");
    return new AnnotatedList(annotation, slots);
  }

  private parseSlot(): Node {
    const token = this.peek();

    if (token.type === "COLON") {
      this.advance();
      return new ArgumentSlotNode(this.expect("IDENTIFIER").value);
    }

    if (token.type === "OPERATOR" || token.type === "LARROW" || token.type === "EQUAL") {
      this.advance();
      let argName: string | undefined;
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
      const argList: string[] = [];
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
      let operator: string | null = null;
      let expression: Node | null = null;
      if (this.peek().type === "LARROW" || this.peek().type === "EQUAL") {
        operator = this.advance().value;
        expression = this.parseExpression();
      }
      return isParent
        ? new ParentSlotNode(name, operator, expression)
        : new DataSlotNode(name, operator, expression);
    }

    throw this.errorAt(token);
  }

  private parseRegularObject(): RegularObjectNode {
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

  private parseBlock(): BlockNode {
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
      const code = this.parseCode(new Set(["RBRAC"]));
      const close = this.expect("RBRAC");
      return new BlockNode(slots, code, this.source.slice(start, close.start));
    }
    const code = this.parseCode(new Set(["RBRAC"]));
    const close = this.expect("RBRAC");
    return new BlockNode(null, code, this.source.slice(start, close.start));
  }
}
