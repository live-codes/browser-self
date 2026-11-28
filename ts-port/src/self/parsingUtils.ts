import { Messages, formatMessage } from "./messages";
import { SelfParsingError } from "./errors";

export function convertDAndOEscapesToX(value: string): string {
  const pattern = /\\(d|o)[0-9]{3}/;
  let match = pattern.exec(value);
  while (match) {
    const decimal =
      match[1] === "d"
        ? Number.parseInt(match[0].slice(2), 10)
        : Number.parseInt(match[0].slice(2), 8);
    if (decimal > 255) {
      throw new SelfParsingError(formatMessage(Messages.INVALID_ESCAPE_CHARACTER, match[0]));
    }
    value = value.replace(match[0], "\\x" + decimal.toString(16));
    match = pattern.exec(value);
  }
  return value;
}

export function removeBackslashFromBackslashQuestionMark(value: string): string {
  return value.replace(/\\\?/g, "?");
}

export function rawStringToNormalString(value: string): string {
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
    result += map[next] ?? next;
  }
  return result;
}
