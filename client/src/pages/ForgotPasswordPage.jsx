import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import EmailInput from "../components/EmailInput";
import StatusAlert from "../components/StatusAlert";
import SubmitButton from "../components/SubmitButton";
import { requestPasswordReset } from "../services/api";

// Step 1 of the flow: the user enters their email and we send them a reset link
function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await requestPasswordReset(email);
      setSuccess(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      icon="bi-key"
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it"
      footer={<Link to="/login"><i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Back to login</Link>}
    >
      <StatusAlert type="success" message={success}>
        <div className="mt-1 text-secondary">Didn't get it? Check your spam folder or send it again.</div>
      </StatusAlert>
      <StatusAlert message={error}>
        {error && /no account/i.test(error) && (
          <div className="mt-1">
            <Link to="/register" className="alert-link">Create an account</Link> instead?
          </div>
        )}
      </StatusAlert>
      <form onSubmit={handleSubmit}>
        <EmailInput value={email} onChange={setEmail} autoFocus />
        <SubmitButton loading={loading} loadingText="Sending link...">
          <i className="bi bi-send me-2" aria-hidden="true"></i>
          {success ? "Send again" : "Send reset link"}
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export default ForgotPasswordPage;
