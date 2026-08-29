import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertReportPublicSafe, buildReportHtml } from "@/lib/channel-trial/reports";

describe("channel reports", () => {
  it("blocks personal information in the public report area", () => {
    assert.throws(
      () => assertReportPublicSafe("孩子小宇，家长13800138000今天很积极"),
      /个人信息/,
    );
  });

  it("renders public and internal areas with an explicit boundary", () => {
    const html = buildReportHtml({
      title: "南极圈试听简报",
      cutoffAt: new Date("2026-08-29T08:00:00.000Z"),
      publicStats: { clicks: 6, registrations: 4, attended: 3, formedDirection: 2 },
      anonymousFeedback: ["活动节奏清晰"],
      nextSteps: ["继续观察一周"],
      internalDetails: ["2 个家庭待跟进"],
    });
    assert.match(html, /对外摘要/);
    assert.match(html, /Watson 内部明细/);
    assert.match(html, /统计截至/);
  });
});
