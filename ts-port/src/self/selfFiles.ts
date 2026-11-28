import { Messages, formatMessage } from "./messages";
import { SelfException } from "./errors";

// Vite inlines every .self file at build time; the map is also the virtual
// filesystem used by the _RunScript primitive (and by the browser app).
const modules = import.meta.glob("./self_files/**/*.self", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const normalizeNewlines = (value: string): string => value.replace(/\r\n?/g, "\n");

const files = new Map<string, string>();
for (const [path, contents] of Object.entries(modules)) {
  files.set(path.replace(/^\.\/self_files\//, ""), normalizeNewlines(contents));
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
