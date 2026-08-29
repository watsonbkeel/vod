import { jsonError, jsonOk } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/admin";
import { isChannelTrialEnabled } from "@/lib/channel-trial/feature-flags";
import { createConfiguredMailer } from "@/lib/channel-trial/mailer";
import { prisma } from "@/lib/db";

export async function POST(_request: Request, { params }: { params: Promise<{ reportId: string }> }) {
  if (!isChannelTrialEnabled()) return jsonError("试听功能已关闭", 404);
  const admin = await getAdminSession();
  if (!admin) return jsonError("请先登录管理后台", 401);
  const { reportId } = await params;
  const report = await prisma.channelReportSnapshot.findUnique({ where: { id: reportId } });
  if (!report) return jsonError("简报不存在", 404);
  const to = process.env.REPORT_EMAIL_TO?.trim();
  if (!to) {
    await prisma.emailDeliveryLog.create({ data: { reportId, recipient: "", subject: "试听渠道简报", provider: "smtp", status: "failed", error: "REPORT_EMAIL_TO 未配置" } });
    await prisma.channelReportSnapshot.update({ where: { id: reportId }, data: { sendStatus: "failed" } });
    return jsonError("未配置报告收件邮箱，当前只能预览", 503);
  }

  const subject = `南极圈试听简报｜第 ${report.version} 版`;
  const mailer = createConfiguredMailer();
  if (!mailer.configured) {
    await prisma.emailDeliveryLog.create({ data: { reportId, recipient: to, subject, provider: "smtp", status: "failed", error: "SMTP 未配置" } });
    await prisma.channelReportSnapshot.update({ where: { id: reportId }, data: { sendStatus: "failed" } });
    return jsonError("SMTP 未配置，当前只能预览", 503);
  }

  try {
    const result = await mailer.send({ to, subject, html: report.html });
    await prisma.emailDeliveryLog.create({ data: { reportId, recipient: to, subject, provider: "smtp", status: "sent", messageId: result.messageId, sentAt: new Date() } });
    const updated = await prisma.channelReportSnapshot.update({ where: { id: reportId }, data: { sendStatus: "sent", sentAt: new Date() } });
    return jsonOk({ report: updated, sentBy: admin.sub });
  } catch {
    await prisma.emailDeliveryLog.create({ data: { reportId, recipient: to, subject, provider: "smtp", status: "failed", error: "SMTP 发送失败" } });
    await prisma.channelReportSnapshot.update({ where: { id: reportId }, data: { sendStatus: "failed" } });
    return jsonError("邮件发送失败，报告仍可重试", 502);
  }
}
