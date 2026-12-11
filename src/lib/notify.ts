import "server-only";
import nodemailer from "nodemailer";
import { site } from "./site";

type Attachment = { filename: string; content: Buffer };

/**
 * SMTP via Nodemailer. Defaults suit Gmail (smtp.gmail.com:465 with an App Password);
 * to move to a domain mailbox later, change SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS.
 */

/** An environment value without stray spaces or the quotes people paste into dashboards. */
function env(name: string) {
  return (process.env[name] ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
}

const SMTP_HOST = env("SMTP_HOST") || "smtp.gmail.com";
const SMTP_USER = env("SMTP_USER");
const SMTP_PASS = env("SMTP_PASS").replace(/\s+/g, ""); // Gmail shows app passwords with spaces
const SMTP_PORT = Number(env("SMTP_PORT") || 465);

const transporter =
  SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465, // 465 = TLS from the start; 587 = STARTTLS
        auth: { user: SMTP_USER, pass: SMTP_PASS },
        // Fail fast rather than letting the hosting platform cut the request off.
        connectionTimeout: 8_000,
        greetingTimeout: 8_000,
        socketTimeout: 15_000,
      })
    : null;

// Gmail always sends as the signed-in account, so the address defaults to SMTP_USER.
const FROM = env("EMAIL_FROM") || `"${site.name}" <${SMTP_USER || "no-reply@localhost"}>`;

/** Addresses from a comma-separated variable; falls back to the sending mailbox so nothing is lost. */
export function recipients(envVar: string): string[] {
  const list = env(envVar)
    .split(",")
    .map((s) => s.trim().replace(/^(["'])(.*)\1$/, "$2").trim())
    .filter(Boolean);
  if (list.length === 0 && SMTP_USER) {
    console.warn(`${envVar} is not set; sending to ${SMTP_USER} instead`);
    return [SMTP_USER];
  }
  return list;
}

/** A short, secret-free description of why sending failed, for logs and the mail check. */
export function describeEmailError(err: unknown) {
  const e = err as { code?: string; responseCode?: number; command?: string; response?: string; message?: string };
  const hint =
    e.code === "EAUTH"
      ? "Login refused: SMTP_USER / SMTP_PASS on the server are wrong. For Gmail, SMTP_PASS must be a current 16-letter App Password."
      : e.code === "ETIMEDOUT" || e.code === "ECONNECTION" || e.code === "ESOCKET"
        ? "Could not reach the mail server: check SMTP_HOST / SMTP_PORT."
        : e.code === "EENVELOPE"
          ? "A recipient address was refused: check BOOKINGS_TO_EMAIL / CLINICIANS_TO_EMAIL."
          : undefined;
  return {
    code: e.code,
    responseCode: e.responseCode,
    command: e.command,
    response: (e.response ?? e.message ?? String(err)).slice(0, 300),
    hint,
  };
}

export async function sendEmail(opts: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: Attachment[];
}) {
  if (!transporter) {
    // Development fallback: no SMTP account configured.
    console.info(`\n[email not sent: SMTP_USER / SMTP_PASS missing] to=${opts.to.join(", ") || "(no recipients set)"} subject="${opts.subject}"`);
    if (opts.attachments?.length)
      console.info(`  attachments: ${opts.attachments.map((a) => `${a.filename} (${a.content.length} bytes)`).join(", ")}`);
    return;
  }
  // Never silently drop a booking because the recipient list is missing.
  if (opts.to.length === 0) throw new Error(`No recipients configured for "${opts.subject}"`);
  try {
    await transporter.sendMail({
      from: FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      replyTo: opts.replyTo,
      attachments: opts.attachments,
    });
  } catch (err) {
    console.error(`Email "${opts.subject}" failed:`, JSON.stringify(describeEmailError(err)));
    throw err;
  }
}

/** Which mail settings the server can see (never their values) and whether Gmail accepts the login. */
export async function checkEmail() {
  const settings = {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER: SMTP_USER ? `${SMTP_USER.slice(0, 2)}…@${SMTP_USER.split("@")[1] ?? "?"}` : "MISSING",
    SMTP_PASS: SMTP_PASS ? `set, ${SMTP_PASS.length} characters` : "MISSING",
    EMAIL_FROM: env("EMAIL_FROM") ? "set" : "not set (uses SMTP_USER)",
    BOOKINGS_TO_EMAIL: `${env("BOOKINGS_TO_EMAIL").split(",").filter((s) => s.trim()).length} address(es)`,
    CLINICIANS_TO_EMAIL: `${env("CLINICIANS_TO_EMAIL").split(",").filter((s) => s.trim()).length} address(es)`,
  };
  if (!transporter) return { ok: false, settings, error: { hint: "SMTP_USER or SMTP_PASS is not set on the server." } };
  const started = Date.now();
  try {
    await transporter.verify();
    return { ok: true, settings, loginMs: Date.now() - started };
  } catch (err) {
    return { ok: false, settings, loginMs: Date.now() - started, error: describeEmailError(err) };
  }
}

/** Optional: forward submissions to a webhook (e.g. Google Sheets via Apps Script). */
export async function postWebhook(kind: string, payload: Record<string, unknown>) {
  const url = process.env.SUBMISSIONS_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, submittedAt: new Date().toISOString(), ...payload }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch (err) {
    console.error("Webhook failed", err);
  }
}

// ── Email templates ─────────────────────────────────────────────

export function esc(v: unknown) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** A table of label/value rows for internal notification emails. */
export function detailsTable(sections: [string, [string, unknown][]][]) {
  return sections
    .map(
      ([title, rows]) => `
      <h3 style="margin:28px 0 8px;font:600 11px/1 Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#19669a">${esc(title)}</h3>
      <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:14px/1.5 Arial,sans-serif;color:#0b1220">
        ${rows
          .filter(([, v]) => v !== undefined && v !== null && v !== "")
          .map(
            ([k, v]) => `<tr>
              <td style="padding:8px 16px 8px 0;border-bottom:1px solid #ebe3d5;color:#8a8578;width:38%;vertical-align:top">${esc(k)}</td>
              <td style="padding:8px 0;border-bottom:1px solid #ebe3d5;white-space:pre-wrap">${esc(v)}</td>
            </tr>`,
          )
          .join("")}
      </table>`,
    )
    .join("");
}

export function emailShell(heading: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f7f3ec;padding:32px 12px">
  <div style="max-width:620px;margin:0 auto;background:#ffffff">
    <div style="background:#0b1220;padding:28px 36px">
      <div style="font:800 15px/1 Arial,sans-serif;letter-spacing:.14em;color:#f7f3ec">SWISS<span style="font-weight:300;color:#2b8fd3">VISION</span></div>
      <div style="margin-top:6px;font:500 9px/1 Arial,sans-serif;letter-spacing:.42em;color:#f7f3ec99">HOME OPTICAL SERVICES</div>
    </div>
    <div style="padding:36px">
      <h1 style="margin:0 0 16px;font:300 28px/1.2 Georgia,serif;color:#0b1220">${esc(heading)}</h1>
      ${body}
    </div>
    <div style="padding:20px 36px;border-top:1px solid #ebe3d5;font:12px/1.5 Arial,sans-serif;color:#8a8578">
      ${esc(site.name)} · a service of ${esc(site.parent)}
    </div>
  </div></body></html>`;
}
