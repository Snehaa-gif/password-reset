// Builds the password reset email (HTML and plain text versions)

// Escape text before putting it inside HTML
const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function resetEmailTemplate({ name, resetLink, minutes }) {
  const safeName = escapeHtml(name);
  const safeLink = escapeHtml(resetLink);

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f4f6fb;padding:32px 12px">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;color:#1f2937">
      <h2 style="margin:0 0 16px;color:#4f46e5">Reset your password</h2>
      <p>Hi ${safeName},</p>
      <p>We received a request to reset the password for your account. Click the button below to choose a new one.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="${safeLink}" style="background:#4f46e5;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">Reset password</a>
      </p>
      <p style="font-size:14px;color:#6b7280">This link expires in <strong>${minutes} minutes</strong> and can be used only once.</p>
      <p style="font-size:14px;color:#6b7280">If the button doesn't work, copy this link into your browser:<br><a href="${safeLink}" style="color:#4f46e5;word-break:break-all">${safeLink}</a></p>
      <p style="font-size:14px;color:#6b7280">If you didn't ask to reset your password, you can ignore this email. Your password won't change.</p>
    </div>
  </div>`;

  const text = `Hi ${name},

We received a request to reset your password. Open this link to choose a new one:
${resetLink}

The link expires in ${minutes} minutes and can be used only once.
If you didn't ask for this, you can ignore this email.`;

  return { subject: "Reset your password", html, text };
}

module.exports = resetEmailTemplate;
