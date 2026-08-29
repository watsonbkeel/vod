type ReportInput = {
  title: string;
  cutoffAt: Date;
  publicStats: {
    clicks: number;
    registrations: number;
    attended: number;
    formedDirection: number;
  };
  anonymousFeedback: string[];
  nextSteps: string[];
  internalDetails: string[];
};

export type ChannelReportStats = {
  cutoffAt: string;
  overall: {
    clicks: number;
    registrations: number;
    confirmed: number;
    attended: number;
    purchased: number;
    manualPaid: number;
    spoke: number;
    formedDirection: number;
  };
  sources: Record<string, { clicks: number; registrations: number; attended: number; purchased: number }>;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export function assertReportPublicSafe(text: string, personalValues: string[] = []) {
  const phonePattern = /1[3-9]\d{9}/;
  const childOrParentNamePattern = /(?:孩子|家长)(?:姓名|称呼)?[\u4e00-\u9fa5]{1,4}/;
  if (phonePattern.test(text) || childOrParentNamePattern.test(text) || personalValues.some((value) => value && text.includes(value))) {
    throw new Error("公开报告包含个人信息");
  }
}

export function buildReportHtml(input: ReportInput) {
  const publicText = [
    input.title,
    `统计截至：${input.cutoffAt.toLocaleString("zh-CN")}`,
    `站内点击 ${input.publicStats.clicks}`,
    `报名 ${input.publicStats.registrations}`,
    `实际到课 ${input.publicStats.attended}`,
    `形成创意方向 ${input.publicStats.formedDirection}`,
    ...input.anonymousFeedback,
    ...input.nextSteps,
  ].join(" ");
  assertReportPublicSafe(publicText);

  const list = (items: string[]) => items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>暂无</p>";
  return `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(input.title)}</title></head>
<body style="font-family:Arial,sans-serif;color:#172033;line-height:1.7;max-width:720px;margin:0 auto;padding:24px">
  <h1>${escapeHtml(input.title)}</h1>
  <p style="color:#64748b">统计截至：${escapeHtml(input.cutoffAt.toLocaleString("zh-CN"))}</p>
  <section>
    <h2>对外摘要</h2>
    <p>站内点击：${input.publicStats.clicks}　报名：${input.publicStats.registrations}　实际到课：${input.publicStats.attended}　形成创意方向：${input.publicStats.formedDirection}</p>
    <h3>匿名反馈</h3>${list(input.anonymousFeedback)}
    <h3>下一步建议</h3>${list(input.nextSteps)}
  </section>
  <hr style="border:0;border-top:1px solid #e2e8f0;margin:32px 0">
  <section>
    <h2>Watson 内部明细</h2>
    ${list(input.internalDetails)}
  </section>
</body>
</html>`;
}

export function buildChannelReportHtml(input: {
  title: string;
  cutoffAt: Date;
  stats: ChannelReportStats;
  anonymousFeedback: string[];
  nextSteps: string[];
  internalDetails: string[];
}) {
  return buildReportHtml({
    title: input.title,
    cutoffAt: input.cutoffAt,
    publicStats: {
      clicks: input.stats.overall.clicks,
      registrations: input.stats.overall.registrations,
      attended: input.stats.overall.attended,
      formedDirection: input.stats.overall.formedDirection,
    },
    anonymousFeedback: input.anonymousFeedback,
    nextSteps: input.nextSteps,
    internalDetails: input.internalDetails,
  });
}
