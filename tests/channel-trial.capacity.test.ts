import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateTrialCapacity, normalizeTrialIdentity } from "@/lib/channel-trial/capacity";

describe("trial capacity", () => {
  it("separates student, observer, staff, and venue capacity", () => {
    assert.deepEqual(
      calculateTrialCapacity(
        { studentCapacity: 8, observerCapacity: 2, venueCapacity: 12, staffCount: 2 },
        { students: 7, observers: 1 },
        true,
      ),
      { ok: true, students: 8, observers: 2, total: 12 },
    );
  });

  it("rejects a registration when only the observer seat is full", () => {
    const result = calculateTrialCapacity(
      { studentCapacity: 8, observerCapacity: 1, venueCapacity: 12, staffCount: 2 },
      { students: 3, observers: 1 },
      true,
    );
    assert.equal(result.ok, false);
    assert.match(result.error, /旁听席/);
  });

  it("normalizes duplicate-registration identity", () => {
    assert.equal(normalizeTrialIdentity("  138 0013 8000 "), "13800138000");
    assert.equal(normalizeTrialIdentity(" 小  宇 "), "小宇");
  });
});
