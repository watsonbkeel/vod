import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildRegistrationSourceSnapshot, normalizeRegistrationInput } from "@/lib/channel-trial/registrations";

describe("trial registration input", () => {
  it("trims user input while preserving optional fields as null", () => {
    assert.deepEqual(
      normalizeRegistrationInput({
        parentName: " 家长 ",
        parentPhone: "138 0013 8000",
        childName: " 小宇 ",
        childAge: 10,
        childGrade: "",
        city: "",
        aiExperience: "",
        interests: " 塔防 ",
        desiredProject: "",
        observerRequested: true,
      }),
      {
        parentName: "家长",
        parentPhone: "13800138000",
        childName: "小宇",
        childAge: 10,
        childGrade: null,
        city: null,
        aiExperience: null,
        interests: "塔防",
        desiredProject: null,
        observerRequested: true,
      },
    );
  });

  it("keeps a source snapshot independent from mutable channel names", () => {
    assert.deepEqual(
      buildRegistrationSourceSnapshot({
        channel: { code: "nanjiquan", name: "南极圈" },
        medium: "wechat_group",
        contentCode: "group_a",
      }),
      { channelCode: "nanjiquan", channelName: "南极圈", medium: "wechat_group", contentCode: "group_a" },
    );
  });
});
