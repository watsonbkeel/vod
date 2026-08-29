import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generateAccessToken, hashAccessToken, tokenMatches } from "@/lib/channel-trial/tokens";

describe("trial access tokens", () => {
  it("generates high-entropy tokens that can be verified without storing plaintext", () => {
    const token = generateAccessToken();
    const hash = hashAccessToken(token);

    assert.ok(token.length >= 40);
    assert.equal(tokenMatches(token, hash), true);
    assert.equal(tokenMatches(`${token}x`, hash), false);
  });
});
