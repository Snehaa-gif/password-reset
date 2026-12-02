// App-wide settings read from environment variables, with safe defaults

// How long a reset link stays valid (minutes)
const RESET_TOKEN_TTL_MINUTES = Number(process.env.RESET_TOKEN_TTL_MINUTES) || 15;

// Public address of the React app, used to build the link inside the email.
// Taken from settings (never from the request) so a forged Host header cannot change it.
// On Render, RENDER_EXTERNAL_URL is set automatically to the service's public address.
const APP_URL = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:5173").replace(/\/+$/, "");

module.exports = { RESET_TOKEN_TTL_MINUTES, APP_URL };
