// Small proxy server so the Resend API key never has to live in the browser.
// The frontend calls POST /api/send-email on this server; this server calls Resend.
import "dotenv/config";
import express from "express";
import cors from "cors";
import { Resend } from "resend";

const PORT = process.env.PORT || 8787;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "EaseCal <onboarding@resend.dev>";

if (!RESEND_API_KEY) {
  console.warn(
    "[easecal-server] RESEND_API_KEY is not set. /api/send-email will return 500 until you add it to server/.env"
  );
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, resendConfigured: Boolean(resend) });
});

// Generic email-send endpoint. The frontend never sees the Resend API key.
app.post("/api/send-email", async (req, res) => {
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
    res.json({ ok: true, id: data?.id });
  } catch (err) {
    console.error("[easecal-server] /api/send-email failed:", err);
    res.status(500).json({ error: "Failed to send email." });
  }
});

// Example: notify you whenever someone submits the feedback form on Home.jsx.
app.post("/api/notify-feedback", async (req, res) => {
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
      replyTo: email,
      text: `From: ${name} <${email}>\n\n${message}`,
    });
    if (error) return res.status(502).json({ error: error.message || "Resend rejected the request." });
    res.json({ ok: true, id: data?.id });
  } catch (err) {
    console.error("[easecal-server] /api/notify-feedback failed:", err);
    res.status(500).json({ error: "Failed to send notification email." });
  }
});

app.listen(PORT, () => {
  console.log(`[easecal-server] Resend proxy listening on http://localhost:${PORT}`);
});
