import "server-only";
import { serverEnv } from "@/lib/server-env";
import { siteUrl } from "@/lib/env";
import { getServiceClient } from "@/lib/supabase/admin";

export interface EmailMessage {
  to: string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export function isEmailConfigured(): boolean {
  return Boolean(serverEnv.RESEND_API_KEY && serverEnv.EMAIL_FROM);
}

/**
 * Sends an email through Resend's HTTP API (no SDK dependency). When email is
 * not configured the message is skipped and logged — submissions are still
 * stored and visible in the dashboard.
 */
export async function sendEmail(message: EmailMessage): Promise<{ sent: boolean; error?: string }> {
  const recipients = message.to.filter(Boolean);
  if (!recipients.length) return { sent: false, error: "no recipients" };
  if (!isEmailConfigured()) {
    console.info(`[email] skipped (email service not configured): ${message.subject}`);
    return { sent: false, error: "not configured" };
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serverEnv.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: serverEnv.EMAIL_FROM,
        to: recipients,
        subject: message.subject,
        text: message.text,
        html: message.html,
        reply_to: message.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const body = await response.text();
      console.error(`[email] send failed (${response.status}): ${body.slice(0, 300)}`);
      return { sent: false, error: `HTTP ${response.status}` };
    }
    return { sent: true };
  } catch (error) {
    console.error("[email] send failed", error);
    return { sent: false, error: error instanceof Error ? error.message : "unknown" };
  }
}

/** Staff recipients: site settings first, NOTIFICATION_EMAIL as a fallback. */
export async function getNotificationRecipients(): Promise<string[]> {
  try {
    const { data } = await getServiceClient().from("site_settings").select("notification_emails").maybeSingle();
    const fromSettings = data?.notification_emails?.filter(Boolean) ?? [];
    if (fromSettings.length) return fromSettings;
  } catch (error) {
    console.error("[email] could not load notification recipients", error);
  }
  return (serverEnv.NOTIFICATION_EMAIL ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Renders a simple, safe key/value notification email. */
export function renderNotification(title: string, rows: [string, string | null | undefined][], adminPath: string) {
  const filtered = rows.filter(([, value]) => value) as [string, string][];
  const link = `${siteUrl}${adminPath}`;
  const text = [title, "", ...filtered.map(([key, value]) => `${key}: ${value}`), "", `Open in dashboard: ${link}`].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1f201c">
<h2 style="font-size:18px">${escapeHtml(title)}</h2>
<table cellpadding="6" style="border-collapse:collapse">${filtered
    .map(([key, value]) => `<tr><td style="color:#676b61;vertical-align:top">${escapeHtml(key)}</td><td style="white-space:pre-wrap">${escapeHtml(value)}</td></tr>`)
    .join("")}</table>
<p><a href="${escapeHtml(link)}">Open in dashboard</a></p></div>`;
  return { text, html };
}
