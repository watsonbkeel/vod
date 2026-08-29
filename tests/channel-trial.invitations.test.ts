import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultInviteDefinitions } from "@/lib/channel-trial/invitations";

describe("channel invitations", () => {
  it("defines exactly one article link and five group links", () => {
    const definitions = defaultInviteDefinitions();
    assert.equal(definitions.length, 6);
    assert.deepEqual(definitions.map((item) => item.contentCode), ["article_01", "group_a", "group_b", "group_c", "group_d", "group_e"]);
    assert.equal(definitions.filter((item) => item.medium === "wechat_group").length, 5);
  });
});
