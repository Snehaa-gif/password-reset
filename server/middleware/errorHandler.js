// Error handling middleware

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Mongoose validation errors -> 400 with every message
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: errors[0], errors });
  }
  // Duplicate email -> 409
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "An account with this email already exists" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body is not valid JSON" });
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Something went wrong on the server" });
}

module.exports = { notFound, errorHandler };
