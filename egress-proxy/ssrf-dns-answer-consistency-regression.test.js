import test from "node:test";
import assert from "node:assert/strict";
import { EgressError, fetchPublicHtml } from "./server.js";

const htmlResponse = {
  status: 200,
  html: "<!doctype html><html><body>ok</body></html>"
};

test("rejects DNS answers whose family metadata does not match the address", async () => {
  await assert.rejects(
    () => fetchPublicHtml("https://example.com/", {
      resolver: async () => [{ address: "93.184.216.34", family: 6 }],
      requestImpl: async () => htmlResponse
    }),
    (error) => error instanceof EgressError && error.code === "non_public_dns_answer"
  );
});

test("rejects malformed DNS answer objects before any outbound request", async () => {
  let requestCalled = false;
  await assert.rejects(
    () => fetchPublicHtml("https://example.com/", {
      resolver: async () => [{ address: "not-an-ip", family: 4 }],
      requestImpl: async () => {
        requestCalled = true;
        return htmlResponse;
      }
    }),
    (error) => error instanceof EgressError && error.code === "non_public_dns_answer"
  );
  assert.equal(requestCalled, false);
});
