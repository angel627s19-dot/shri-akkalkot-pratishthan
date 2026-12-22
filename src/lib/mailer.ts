import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";

export interface MailSendResult {
  sent: boolean;
  configured: boolean;
  message: string;
  messageId?: string;
}

export async function getSmtpConfig() {
  const setting = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
  const host = setting?.smtpHost?.trim() || process.env.SMTP_HOST?.trim() || "";
  const port = setting?.smtpPort || Number(process.env.SMTP_PORT || 587);
  const user = setting?.smtpUser?.trim() || process.env.SMTP_USER?.trim() || "";
  const decryptedDbPass = setting?.smtpPasswordEncrypted
    ? decryptSecret(setting.smtpPasswordEncrypted)
    : "";
  const pass = decryptedDbPass || process.env.SMTP_PASS?.trim() || "";
  const encryption = setting?.smtpEncryption || "TLS";
  const orgName = setting?.orgName || "Shri Akkalkot Pratishthan";
  const fromEmail = user || setting?.contactEmail || "info@akkalkotpratishthan.org";

  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    user,
    pass,
    encryption,
    from: `"${orgName}" <${fromEmail}>`,
    enableEmailNotifications: setting?.enableEmailNotifications ?? true,
    autoSendDonationReceipt: setting?.autoSendDonationReceipt ?? true,
  };
}

export async function sendMail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<MailSendResult> {
  const cfg = await getSmtpConfig();

  if (!cfg.configured) {
    return {
      sent: false,
      configured: false,
      message:
        "SMTP credentials are not configured. Configure SMTP Host, Username, and Password in Admin Settings or environment variables to send live emails.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.encryption === "SSL" || cfg.port === 465,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
      tls: cfg.encryption === "NONE" ? { rejectUnauthorized: false } : undefined,
    });

    const info = await transporter.sendMail({
      from: cfg.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    return {
      sent: true,
      configured: true,
      message: "Email delivered successfully.",
      messageId: info.messageId,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to deliver email via SMTP";
    return {
      sent: false,
      configured: true,
      message: msg,
    };
  }
}
