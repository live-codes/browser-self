import { Messages, formatMessage } from "./messages";
import { SelfException } from "./errors";
import { SELF_FILES } from "./selfFiles.generated";

// The generated map holds `?raw` imports, which Vite understands natively and the package build
// loads as text. It is also the virtual filesystem used by the _RunScript primitive.
const normalizeNewlines = (value: string): string => value.replace(/\r\n?/g, "\n");

const files = new Map<string, string>();
for (const [path, contents] of Object.entries(SELF_FILES)) {
  files.set(path, normalizeNewlines(contents));
}

function normalize(path: string): string {
  return path
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^self_files\//, "");
}

export function readSelfFile(path: string): string {
  const key = normalize(path);
  const contents = files.get(key);
  if (contents === undefined) {
    throw new SelfException(formatMessage(Messages.FILE_NOT_FOUND, path));
  }
  return normalizeNewlines(contents);
}

export function writeSelfFile(path: string, contents: string): void {
  files.set(normalize(path), normalizeNewlines(contents));
}

export function selfFileNames(): string[] {
  return [...files.keys()];
}
