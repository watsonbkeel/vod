import nodemailer from "nodemailer";

type MailerEnv = {
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_SECURE?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  SMTP_FROM?: string;
};

type Mail = { to: string; subject: string; html: string };

export function createConfiguredMailer(env: MailerEnv = process.env as MailerEnv) {
  const configured = Boolean(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_FROM);
  const transporter = configured
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT),
        secure: env.SMTP_SECURE === "true",
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      })
    : null;

  return {
    configured,
    async send(mail: Mail) {
      if (!transporter) throw new Error("SMTP 未配置，暂时无法发送报告");
      return transporter.sendMail({ from: env.SMTP_FROM, ...mail });
    },
  };
}
