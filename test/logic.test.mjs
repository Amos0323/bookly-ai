import test from "node:test";
import assert from "node:assert/strict";
import { buildFallbackReply, detectRequestedSlot } from "../server/logic.mjs";

test("detects a valid requested slot", () => {
  assert.equal(detectRequestedSlot("14:30 works for me"), "14:30");
});

test("asks for a slot when no time is supplied", () => {
  const result = buildFallbackReply("Can I book on Friday afternoon?");
  assert.equal(result.intent, "availability");
  assert.match(result.reply, /13:00/);
});

test("handles booking changes", () => {
  assert.equal(buildFallbackReply("I need to reschedule").intent, "change");
});
