import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createInterpreter, SELF_VERSION } from "../dist/self.js";

test("ESM entry runs Self and collects output", async () => {
  const interpreter = await createInterpreter();
  assert.equal(interpreter.version, SELF_VERSION);

  const result = await interpreter.run("'Hello' printLine. 1 + 2.");
  assert.equal(result.output, "Hello\n");
  assert.equal(result.stdout, "Hello\n");
  assert.equal(result.stderr, "");
  assert.deepEqual(result.errors, []);
  assert.equal(result.exitCode, 0);
  assert.equal(result.result, "3");
  assert.equal(typeof result.durationMs, "number");

  interpreter.dispose();
  await assert.rejects(() => interpreter.run("1."), /disposed/);
});

test("the Self world persists between runs", async () => {
  const interpreter = await createInterpreter();
  assert.equal((await interpreter.run("lobby _AddSlots: (| packaged_x <- 7 |).")).exitCode, 0);
  assert.equal((await interpreter.run("packaged_x")).result, "7");
  interpreter.dispose();
});

test("errors are reported without throwing", async () => {
  const interpreter = await createInterpreter();
  const result = await interpreter.run("1 + nope.");
  assert.equal(result.exitCode, 1);
  assert.equal(result.errors.length, 1);
  assert.match(result.errors[0], /nope/);
  assert.equal(result.result, null);
  interpreter.dispose();
});

test("IIFE bundle exposes selfTs and runs Self", async () => {
  const source = await readFile(new URL("../dist/self.global.js", import.meta.url), "utf8");
  const factory = new Function("self", `${source}\nreturn selfTs;`);
  const selfTs = factory({});
  assert.equal(typeof selfTs.createInterpreter, "function");

  const interpreter = await selfTs.createInterpreter();
  const result = await interpreter.run("'from the IIFE' printLine.");
  assert.equal(result.output, "from the IIFE\n");
  interpreter.dispose();
});
