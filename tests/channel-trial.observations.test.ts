import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getObservationProgress } from "@/lib/channel-trial/observations";

describe("trial classroom observations", () => {
  it("counts the four quick interaction milestones", () => {
    assert.deepEqual(
      getObservationProgress({ spoke: true, expressedIdea: true, published: false, formedDirection: true }),
      { completed: 3, total: 4, pending: ["已完成主创发布"] },
    );
  });
});
