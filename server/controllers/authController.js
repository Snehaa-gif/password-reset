// Controller: register, login and the password reset flow
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const resetEmail = require("../utils/resetEmailTemplate");
const { RESET_TOKEN_TTL_MINUTES, APP_URL } = require("../config/settings");

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const TOKEN_PATTERN = /^[a-f0-9]{64}$/; // 32 random bytes written as hex

// Small helper so every response has the same shape
const fail = (res, status, message, code) => res.status(status).json({ success: false, message, ...(code && { code }) });

// Shape of a user that is safe to send to the browser
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password } = req.body || {};
  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, message: "Account created. You can log in now.", user: publicUser(user) });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return fail(res, 400, "Email and password are required");

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!user || !(await user.comparePassword(String(password)))) {
    return fail(res, 401, "Incorrect email or password");
  }
  res.json({ success: true, message: `Welcome back, ${user.name}!`, user: publicUser(user) });
}

// POST /api/auth/forgot-password
// 1. Check the user exists  2. Create a random string and store it  3. Email a link containing it
async function forgotPassword(req, res) {
  const email = String(req.body?.email || "").toLowerCase().trim();
  if (!EMAIL_PATTERN.test(email)) return fail(res, 400, "Please enter a valid email address");

  const user = await User.findOne({ email });
  if (!user) return fail(res, 404, "No account found with that email address", "USER_NOT_FOUND");

  const token = user.createResetToken(RESET_TOKEN_TTL_MINUTES);
  await user.save({ validateBeforeSave: false });

  const resetLink = `${APP_URL}/reset-password/${token}`;
  try {
    const { subject, html, text } = resetEmail({ name: user.name, resetLink, minutes: RESET_TOKEN_TTL_MINUTES });
    await sendEmail({ to: user.email, subject, html, text });
  } catch (error) {
    // The email did not go out, so the stored string is useless: remove it
    console.error("Sending the reset email failed:", error.message);
    user.clearResetToken();
    await user.save({ validateBeforeSave: false });
    return fail(res, 500, "We couldn't send the reset email. Please try again later.", "EMAIL_FAILED");
  }

  res.json({
    success: true,
    message: `A password reset link has been sent to ${user.email}. It expires in ${RESET_TOKEN_TTL_MINUTES} minutes.`,
  });
}

// Finds the user that owns a reset string, or sends the right error and returns null
async function findUserByResetToken(token, res) {
  if (!TOKEN_PATTERN.test(String(token))) {
    fail(res, 400, "This reset link is invalid. Please request a new one.", "TOKEN_INVALID");
    return null;
  }
  const user = await User.findOne({ resetPasswordToken: User.hashResetToken(token) }).select(
    "+resetPasswordToken +resetPasswordExpires +password"
  );
  if (!user) {
    fail(res, 400, "This reset link is invalid or has already been used. Please request a new one.", "TOKEN_INVALID");
    return null;
  }
  if (user.resetPasswordExpires.getTime() < Date.now()) {
    fail(res, 410, "This reset link has expired. Please request a new one.", "TOKEN_EXPIRED");
    return null;
  }
  return user;
}

// GET /api/auth/reset-password/:token
// Called when the user opens the link: checks the string matches before showing the form
async function verifyResetToken(req, res) {
  const user = await findUserByResetToken(req.params.token, res);
  if (!user) return;
  res.json({ success: true, message: "Reset link is valid", email: user.email, expiresAt: user.resetPasswordExpires });
}

// POST /api/auth/reset-password/:token
// Checks the string again (it may have expired while the form was open), saves the new password
// and clears the string so the link cannot be used twice
async function resetPassword(req, res) {
  const { password, confirmPassword } = req.body || {};
  if (!password || String(password).length < 6) return fail(res, 400, "Password must be at least 6 characters");
  if (confirmPassword !== undefined && password !== confirmPassword) return fail(res, 400, "Passwords do not match");

  const user = await findUserByResetToken(req.params.token, res);
  if (!user) return;

  if (await user.comparePassword(String(password))) {
    return fail(res, 400, "Your new password must be different from your old one");
  }

  user.password = String(password);
  user.clearResetToken();
  await user.save();

  res.json({ success: true, message: "Your password has been reset. You can log in with your new password." });
}

module.exports = { register, login, forgotPassword, verifyResetToken, resetPassword };
