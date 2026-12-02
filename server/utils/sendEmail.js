// Sends an email. Three ways, picked from the environment variables:
//  1. BREVO_API_KEY set  -> Brevo's HTTPS email API (works on hosts that block SMTP ports)
//  2. SMTP_HOST set      -> any SMTP server through Nodemailer (e.g. Gmail with an app password)
//  3. neither (local development only) -> a free Ethereal test inbox; the preview link is printed in the console
// MAIL_TRANSPORT=log prints the email to the console instead of sending it (handy for local testing)
const nodemailer = require("nodemailer");

let cachedTransport; // reuse one SMTP / Ethereal connection setup

async function getTransport() {
  if (cachedTransport) return cachedTransport;

  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT) || 587;
    cachedTransport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 uses TLS from the start, 587 upgrades with STARTTLS
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    return cachedTransport;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("No email service is configured (set BREVO_API_KEY or SMTP_HOST)");
  }

  const testAccount = await nodemailer.createTestAccount();
  cachedTransport = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  console.log("No email service configured: using an Ethereal test inbox");
  return cachedTransport;
}

// Sender shown in the inbox, e.g. "Password Reset <no-reply@example.com>"
function fromAddress() {
  return process.env.MAIL_FROM || process.env.SMTP_USER || "Password Reset <no-reply@example.com>";
}

// Brevo needs the sender as { name, email }
function parseFrom(from) {
  const match = /^(.*)<(.+)>$/.exec(from);
  return match ? { name: match[1].trim() || undefined, email: match[2].trim() } : { email: from.trim() };
}

async function sendWithBrevo({ to, subject, html, text }) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: parseFrom(fromAddress()), to: [{ email: to }], subject, htmlContent: html, textContent: text }),
  });
  if (!response.ok) {
    throw new Error(`Brevo responded ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
}

async function sendEmail({ to, subject, html, text }) {
  if (process.env.MAIL_TRANSPORT === "log" && process.env.NODE_ENV !== "production") {
    console.log(`[email to ${to}] ${subject}\n${text}`);
    return { logged: true };
  }
  if (process.env.BREVO_API_KEY) return sendWithBrevo({ to, subject, html, text });

  const transport = await getTransport();
  const info = await transport.sendMail({ from: fromAddress(), to, subject, html, text });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) console.log(`Preview the email at: ${previewUrl}`);
  return info;
}

module.exports = sendEmail;
