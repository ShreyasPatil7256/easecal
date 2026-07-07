// Vercel Serverless Function: POST /api/send-email
// Runs server-side only — RESEND_API_KEY never reaches the browser.
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "EaseCal <onboarding@resend.dev>";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!resend) {
    return res.status(500).json({ error: "Server is missing RESEND_API_KEY." });
  }

  const { to, subject, html, text, replyTo } = req.body || {};
  if (!to || !subject || (!html && !text)) {
    return res.status(400).json({ error: "Required: to, subject, and html or text." });
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
      text,
      reply_to: replyTo,
    });
    if (error) return res.status(502).json({ error: error.message || "Resend rejected the request." });
    res.status(200).json({ ok: true, id: data?.id });
  } catch (err) {
    console.error("[api/send-email] failed:", err);
    res.status(500).json({ error: "Failed to send email." });
  }
}
