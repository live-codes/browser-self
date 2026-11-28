let output = "";

export function resetOutput(): void {
  output = "";
}

export function writeOutput(text: string): void {
  output += text;
}

export function getOutput(): string {
  return output;
}
