import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import PasswordInput from "../components/PasswordInput";
import PasswordStrength from "../components/PasswordStrength";
import StatusAlert from "../components/StatusAlert";
import SubmitButton from "../components/SubmitButton";
import { resetPassword, verifyResetToken } from "../services/api";

// Step 2 of the flow: the user opens the emailed link.
// We first check the random string with the server; only a matching, unexpired string shows the form.
function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  // "checking" -> "valid" | "invalid" | "expired"
  const [status, setStatus] = useState("checking");
  const [linkMessage, setLinkMessage] = useState("");
  const [email, setEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Shows the expired / invalid state with the server's message
  function showLinkProblem(err) {
    setStatus(err.code === "TOKEN_EXPIRED" ? "expired" : "invalid");
    setLinkMessage(err.message);
  }

  // Check the link as soon as the page opens
  useEffect(() => {
    let cancelled = false;
    verifyResetToken(token)
      .then((data) => {
        if (cancelled) return;
        setEmail(data.email);
        setExpiresAt(new Date(data.expiresAt));
        setStatus("valid");
      })
      .catch((err) => !cancelled && showLinkProblem(err));
    return () => {
      cancelled = true;
    };
  }, [token]);

  // If the user keeps the page open past the expiry time, switch to the expired alert
  useEffect(() => {
    if (status !== "valid" || !expiresAt) return;
    const timer = setTimeout(() => {
      setStatus("expired");
      setLinkMessage("This reset link has expired. Please request a new one.");
    }, Math.max(0, expiresAt.getTime() - Date.now()));
    return () => clearTimeout(timer);
  }, [status, expiresAt]);

  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    if (password !== confirmPassword) return setError("Passwords do not match");

    setLoading(true);
    try {
      const data = await resetPassword(token, password, confirmPassword);
      navigate("/login", { replace: true, state: { notice: data.message, email } });
    } catch (err) {
      if (err.code === "TOKEN_EXPIRED" || err.code === "TOKEN_INVALID") showLinkProblem(err);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Checking the link
  if (status === "checking") {
    return (
      <AuthCard icon="bi-shield-lock" title="Checking your link" subtitle="This only takes a moment">
        <div className="text-center py-3">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Checking link...</span>
          </div>
        </div>
      </AuthCard>
    );
  }

  // Link expired or does not match
  if (status === "expired" || status === "invalid") {
    const expired = status === "expired";
    return (
      <AuthCard
        icon={expired ? "bi-clock-history" : "bi-x-octagon"}
        title={expired ? "Link expired" : "Invalid link"}
        footer={<Link to="/login"><i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Back to login</Link>}
      >
        <StatusAlert type={expired ? "warning" : "danger"} message={linkMessage} />
        <Link to="/forgot-password" className="btn btn-primary w-100 py-2 fw-medium">
          <i className="bi bi-arrow-repeat me-2" aria-hidden="true"></i>Request a new link
        </Link>
      </AuthCard>
    );
  }

  // Link is valid: show the new password form
  return (
    <AuthCard
      icon="bi-shield-lock"
      title="Set a new password"
      subtitle={<>for <span className="fw-medium text-body">{email}</span></>}
      footer={<Link to="/login"><i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Back to login</Link>}
    >
      <StatusAlert message={error} />
      <form onSubmit={handleSubmit}>
        <PasswordInput id="new-password" label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordStrength password={password} />
        <PasswordInput
          id="confirm-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          invalid={passwordsMismatch}
          feedback="Passwords do not match"
        />
        <p className="small text-secondary">
          <i className="bi bi-clock me-1" aria-hidden="true"></i>
          This link expires at {expiresAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
        </p>
        <SubmitButton loading={loading} loadingText="Saving...">Reset password</SubmitButton>
      </form>
    </AuthCard>
  );
}

export default ResetPasswordPage;
