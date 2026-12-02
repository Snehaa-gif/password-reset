// Routes: /api/auth/...
const express = require("express");
const rateLimit = require("express-rate-limit");
const auth = require("../controllers/authController");

const router = express.Router();

// Limit repeated attempts so the endpoints cannot be used to spam emails or guess passwords
const limiter = (max) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts. Please wait a few minutes and try again." },
  });

router.post("/register", limiter(20), auth.register);
router.post("/login", limiter(20), auth.login);
router.post("/forgot-password", limiter(5), auth.forgotPassword);
router.get("/reset-password/:token", limiter(30), auth.verifyResetToken);
router.post("/reset-password/:token", limiter(10), auth.resetPassword);

module.exports = router;
