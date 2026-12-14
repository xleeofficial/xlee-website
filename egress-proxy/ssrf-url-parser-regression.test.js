import test from "node:test";
import assert from "node:assert/strict";
import { validateTargetUrl } from "./server.js";

test("rejects URL forms that can hide authority or reach local names", () => {
  for (const raw of [
    "https://user:pass@example.com/",
    "http://localhost/",
    "http://service.local/",
    "http://service.internal/",
    "http://service.test/",
    "http://service.invalid/",
    "http://example.com:8080/"
  ]) {
    assert.throws(() => validateTargetUrl(raw), /invalid_url|blocked_hostname|nonstandard_port/, raw);
  }
});

test("rejects trailing-dot names instead of normalizing them into a different policy decision", () => {
  assert.throws(() => validateTargetUrl("https://example.com./"), /blocked_hostname/);
});

test("removes fragments without changing the authority or scheme", () => {
  const url = validateTargetUrl("HTTPS://Example.COM/path#fragment");
  assert.equal(url.protocol, "https:");
  assert.equal(url.hostname, "example.com");
  assert.equal(url.hash, "");
  assert.equal(url.pathname, "/path");
});
