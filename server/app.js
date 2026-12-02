// Express app setup: middleware, API routes, the built React app and error handling
const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.set("trust proxy", 1); // behind Render's proxy: lets the rate limiter see the real client IP
app.use(cors());
app.use(express.json({ limit: "10kb" }));

// Simple health check
app.get("/api/health", (req, res) => res.json({ success: true, status: "ok" }));

app.use("/api/auth", authRoutes);

// Serve the built React app (client/dist) when it exists, so one server hosts everything
const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Any non-API GET goes to index.html so React Router can handle /reset-password/:token etc.
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
