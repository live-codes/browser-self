export declare const CONFIG: {
    MAX_OBJECT_DEPTH: number;
    MAX_LIST_LENGTH: number;
    COLOR: boolean;
    TAB_SIZE: number;
    LIMIT_SLOT_ANNOTATIONS: boolean;
    LIMIT_CODE: boolean;
    MAX_ANNOTATION_SIZE: number;
    USE_CODE_STRING: boolean;
    USE_ALT_STRING: boolean;
    REMOVE_ANNOTATIONS: boolean;
    USE_TEST_PRINTER: boolean;
};
export declare const COLORS: {
    HEADER: string;
    YELLOW: string;
    BLUE: string;
    GREEN: string;
    RED: string;
    ORANGE: string;
    ENDC: string;
};
export declare const OBJECT_COLORS: Record<string, string>;
export declare function addColor(value: string, type: string): string;
