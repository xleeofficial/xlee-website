import test from "node:test";
import assert from "node:assert/strict";
import { validateTargetUrl } from "./server.js";

test("rejects alternate numeric and hex IPv4 literal encodings before DNS", () => {
  for (const raw of [
    "http://2130706433/",
    "http://0x7f000001/",
    "http://0177.0.0.1/",
    "http://127.1/",
    "http://127.0.1/",
    "http://127.0.0.1/"
  ]) {
    assert.throws(() => validateTargetUrl(raw), /ip_literal_blocked/, raw);
  }
});

test("still accepts ordinary public DNS hostnames with numeric labels", () => {
  assert.equal(validateTargetUrl("https://123.example.com/").hostname, "123.example.com");
});
