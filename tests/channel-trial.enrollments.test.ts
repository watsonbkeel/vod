import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildEnrollmentChildKey, ensureEnrollmentForPaidOrder } from "@/lib/channel-trial/enrollments";

describe("channel trial enrollment bridge", () => {
  it("normalizes a child identity for idempotent enrollment", () => {
    assert.equal(buildEnrollmentChildKey({ name: " 小宇 ", age: 10, grade: "五年级" }), "小宇|10|五年级");
  });

  it("does not create an enrollment for a legacy paid order without an offering", async () => {
    const calls: string[] = [];
    const tx = {
      order: {
        findUnique: async () => ({
          id: "order-1",
          status: "paid",
          offeringId: null,
          registrationId: null,
          userId: "user-1",
        }),
      },
    } as never;

    const result = await ensureEnrollmentForPaidOrder(tx, "order-1", {
      onLegacyOrder: () => calls.push("legacy"),
    });

    assert.equal(result, null);
    assert.deepEqual(calls, ["legacy"]);
  });

  it("requires a child snapshot when an offering order has no registration", async () => {
    const tx = {
      order: {
        findUnique: async () => ({
          id: "order-2",
          status: "paid",
          offeringId: "offering-1",
          offering: { id: "offering-1", capacity: 8 },
          registrationId: null,
          userId: "user-1",
          childNameSnapshot: null,
        }),
      },
    } as never;

    await assert.rejects(
      () => ensureEnrollmentForPaidOrder(tx, "order-2"),
      /缺少孩子信息/,
    );
  });
});
