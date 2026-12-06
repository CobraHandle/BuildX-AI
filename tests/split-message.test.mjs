import test from "node:test";
import assert from "node:assert/strict";
import { splitMessage } from "../dist/bot.js";

test("keeps short messages in one chunk", () => {
  assert.deepEqual(splitMessage("hello", 10), ["hello"]);
});

test("splits long messages without exceeding the limit", () => {
  const result = splitMessage("alpha\nbeta\ngamma\ndelta", 10);
  assert.ok(result.length > 1);
  assert.ok(result.every(chunk => chunk.length <= 10));
  assert.equal(result.join("").replaceAll("\n", ""), "alphabetagammadelta");
});

test("splits long unbroken text", () => {
  const result = splitMessage("abcdefghijklmnop", 5);
  assert.deepEqual(result, ["abcde", "fghij", "klmno", "p"]);
});

test("rejects invalid message limits", () => {
  assert.throws(() => splitMessage("hello", 0), /positive integer/);
});
