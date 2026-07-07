// Vercel Serverless Function: POST /api/notify-feedback
// Called (best-effort) from src/pages/Home.jsx after a feedback row is saved to Supabase.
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

  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Required: name, email, message." });
  }
  const notifyTo = process.env.FEEDBACK_NOTIFY_EMAIL;
  if (!notifyTo) {
    return res.status(500).json({ error: "Server is missing FEEDBACK_NOTIFY_EMAIL." });
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: notifyTo,
      subject: `New EaseCal feedback from ${name}`,
      reply_to: email,
      text: `From: ${name} <${email}>\n\n${message}`,
    });
    if (error) return res.status(502).json({ error: error.message || "Resend rejected the request." });
    res.status(200).json({ ok: true, id: data?.id });
  } catch (err) {
    console.error("[api/notify-feedback] failed:", err);
    res.status(500).json({ error: "Failed to send notification email." });
  }
}
