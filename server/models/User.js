// Model: a user account, plus the fields used by the password reset flow
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name can be at most 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never returned by queries unless asked for
    },
    // The random string from the reset email. Only its SHA-256 hash is stored,
    // so someone who reads the database still cannot use the link.
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

// Hash the password before saving (only when it is new or changed)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Check a plain password against the stored hash
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Hash a reset string the same way every time, so it can be looked up later
userSchema.statics.hashResetToken = function (token) {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Create a new random string, store its hash and expiry, and return the plain string
userSchema.methods.createResetToken = function (minutesValid) {
  const token = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = this.constructor.hashResetToken(token);
  this.resetPasswordExpires = new Date(Date.now() + minutesValid * 60 * 1000);
  return token;
};

// Remove the random string once it has been used
userSchema.methods.clearResetToken = function () {
  this.resetPasswordToken = undefined;
  this.resetPasswordExpires = undefined;
};

// Own collection name, so this app can share a database with other projects without clashing
module.exports = mongoose.model("User", userSchema, "password_reset_users");
