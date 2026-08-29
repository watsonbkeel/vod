import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isChannelTrialEnabled, isChannelTrialPublicEnabled } from "@/lib/channel-trial/feature-flags";

describe("channel trial feature flags", () => {
  it("are disabled by default", () => {
    assert.equal(isChannelTrialEnabled({}), false);
    assert.equal(isChannelTrialPublicEnabled({}), false);
  });

  it("requires both flags for public pages", () => {
    assert.equal(isChannelTrialPublicEnabled({ CHANNEL_TRIAL_ENABLED: "true" }), false);
    assert.equal(isChannelTrialPublicEnabled({ CHANNEL_TRIAL_ENABLED: "true", CHANNEL_TRIAL_PUBLIC_ENABLED: "true" }), true);
  });
});
