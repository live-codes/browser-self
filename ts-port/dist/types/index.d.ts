export * from "./self";
export declare const SELF_VERSION = "0.1.0";
export interface CreateInterpreterOptions {
    /**
     * Called with 0 then 1 while the core Self world is prepared. The world is shared by every
     * interpreter in this realm, so this runs once.
     */
    onProgress?: (value: number) => void;
}
export interface SelfRunResult {
    stdout: string;
    stderr: string;
    /** stdout and stderr in write order; Self currently writes only stdout. */
    output: string;
    /** Empty on success, so `errors.length` is a reliable failure test. */
    errors: string[];
    /** 0 on success, 1 on a parse or runtime error. */
    exitCode: 0 | 1;
    /** The printed value of the final expression, when it has a concise representation. */
    result: string | null;
    durationMs: number;
}
export interface SelfInterpreter {
    readonly ready: true;
    readonly version: string;
    /**
     * Evaluate Self source. Calls on one interpreter are serialized, and the Self world persists
     * between runs (as in a normal Self session). `input` is accepted for API symmetry with the other
     * LiveCodes interpreters but the core Self modules do not expose stdin.
     */
    run(code: string, input?: string): Promise<SelfRunResult>;
    /** Detach this handle. The shared warm world stays available to other handles. */
    dispose(): void;
}
/**
 * Create a Self interpreter. The core world is bootstrapped once per realm and shared by subsequent
 * calls, so repeated calls are cheap; each handle has its own disposed flag.
 */
export declare function createInterpreter(options?: CreateInterpreterOptions): Promise<SelfInterpreter>;
