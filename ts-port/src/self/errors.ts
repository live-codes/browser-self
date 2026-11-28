export class SelfException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SelfException";
  }
}

export class SelfParsingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SelfParsingError";
  }
}
