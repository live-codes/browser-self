export const CONFIG = {
  MAX_OBJECT_DEPTH: 2,
  MAX_LIST_LENGTH: 7,
  COLOR: false,
  TAB_SIZE: 2,
  LIMIT_SLOT_ANNOTATIONS: true,
  LIMIT_CODE: true,
  MAX_ANNOTATION_SIZE: 30,
  USE_CODE_STRING: true,
  USE_ALT_STRING: false,
  REMOVE_ANNOTATIONS: true,
  USE_TEST_PRINTER: false,
};

export const COLORS = {
  HEADER: "\u001b[95m",
  YELLOW: "\u001b[38;2;255;230;120m",
  BLUE: "\u001b[38;2;140;255;215m",
  GREEN: "\u001b[38;2;0;255;0m",
  RED: "\u001b[38;2;180;60;60m",
  ORANGE: "\u001b[38;2;255;140;60m",
  ENDC: "\u001b[0m",
};

export const OBJECT_COLORS: Record<string, string> = {
  warn: COLORS.RED,
  annotation: COLORS.ORANGE,
  code: COLORS.BLUE,
  type: COLORS.YELLOW,
  slot_name: COLORS.HEADER,
};

export function addColor(value: string, type: string): string {
  if (!CONFIG.COLOR) return value;
  return `${OBJECT_COLORS[type]}${value}${COLORS.ENDC}`;
}
