# Password Reset Flow

A complete "forgot password" flow with email verification, built with **React + Bootstrap** (front end), **Node.js + Express** (back end) and **MongoDB** (Mongoose).

- **Live app:** https://password-reset-v3kh.onrender.com (the free server sleeps when idle, so the first load can take up to a minute)

## How the flow works

1. **Forgot password page:** the user enters their email.
2. The server **checks the user exists** in the database. If not, it returns an error message ("No account found with that email address").
3. If the user exists, the server **generates a random string** (32 random bytes), **stores it in the database** with an expiry time, and **emails a link** containing the string: `APP_URL/reset-password/<random string>`.
4. When the user **opens the link**, the React page sends the string to the server, which **checks it matches** the one in the database and hasn't expired.
5. If it matches, the **password reset form** is shown. If not, an error message is shown.
6. When the form is submitted, the server checks the string again, **saves the new (hashed) password** and **clears the random string** from the database, so the link works only once.
7. If the link has **expired** (default 15 minutes), the user gets an alert and a button to request a new link. This also happens if the link expires while the form is open.

```
Forgot page ──email──▶ user exists? ──no──▶ error message
                           │ yes
                           ▼
          random string ─▶ stored in DB (hashed) + expiry ─▶ email with link
                           │
User opens link ──string──▶ matches & not expired? ──no──▶ "invalid" / "expired" alert
                           │ yes
                           ▼
          new password form ─▶ password saved, string cleared ─▶ log in
```

## Security details

- Only a **SHA-256 hash** of the random string is stored, so the link can't be rebuilt from the database.
- Passwords are hashed with **bcrypt** and never returned by the API.
- The link is **single use** and **expires** (configurable with `RESET_TOKEN_TTL_MINUTES`).
- The email link is built from the `APP_URL` setting, never from the request, so it can't be redirected with a forged header.
- **Rate limiting** on login, sign-up and reset endpoints (e.g. 5 reset emails per 15 minutes per IP).

## API

| Method | Endpoint | Body | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `name, email, password` | Create an account |
| POST | `/api/auth/login` | `email, password` | Log in |
| POST | `/api/auth/forgot-password` | `email` | Check the user, store a random string, email the link |
| GET | `/api/auth/reset-password/:token` | | Check the string from the link |
| POST | `/api/auth/reset-password/:token` | `password, confirmPassword` | Save the new password and clear the string |

Error responses look like `{ "success": false, "message": "...", "code": "..." }`:

| Status | Code | When |
| --- | --- | --- |
| 400 | | Missing or invalid input, passwords don't match, new password same as old |
| 400 | `TOKEN_INVALID` | Link doesn't match (wrong, already used or replaced by a newer link) |
| 401 | | Wrong email or password at login |
| 404 | `USER_NOT_FOUND` | No account with that email |
| 409 | | Email already registered |
| 410 | `TOKEN_EXPIRED` | Link has expired |
| 429 | | Too many attempts |
| 500 | `EMAIL_FAILED` | The email could not be sent |

## Pages (React + Bootstrap)

| Route | Page |
| --- | --- |
| `/login` | Log in, with a "Forgot password?" link |
| `/register` | Sign up (with a password strength meter) |
| `/forgot-password` | Enter your email to get a reset link |
| `/reset-password/:token` | Checks the link, then shows the new password form, or an "invalid" / "expired" alert |
| `/home` | Shown after logging in |

Bootstrap 5 layout (responsive), Bootstrap Icons and the Poppins font.

## Project structure

```
server/
  server.js              starts the app
  app.js                 Express setup, API routes, serves the built React app
  config/                database connection, settings
  models/User.js         user + reset string fields and helpers
  controllers/           register, login, forgot, verify, reset
  routes/authRoutes.js   endpoints + rate limits
  middleware/            404 and error handling
  utils/                 email sending + email template
client/                  React app (Vite)
  src/pages/             Login, Register, ForgotPassword, ResetPassword, Home, NotFound
  src/components/        card, alerts, inputs, password strength, submit button
  src/services/          API calls, session
```

## Run locally

```bash
cp .env.example .env          # then fill in MONGODB_URI
npm install                   # server packages
npm run build                 # installs and builds the React app into client/dist
npm start                     # http://localhost:5000 serves the API and the app
```

For live reloading while developing, run `npm run dev` (server on :5000) and `npm run dev --prefix client` (React on :5173, API calls are proxied).

### Email

Set **one** of these in `.env`:

- `BREVO_API_KEY` sends through Brevo's HTTPS API (useful on hosts that block SMTP ports).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` sends through any SMTP server with Nodemailer, e.g. Gmail with an app password.

With neither set, local development uses a free **Ethereal** test inbox and prints a preview link in the console. `MAIL_TRANSPORT=log` prints the email (including the link) to the console instead.

## Deploy (Render)

One web service hosts both the API and the React app:

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Environment variables:** `MONGODB_URI`, `NODE_ENV=production`, and the email settings above. Users are stored in the `password_reset_users` collection, so the database can be shared with other projects. `APP_URL` is optional on Render: it defaults to the service address Render provides (`RENDER_EXTERNAL_URL`).
