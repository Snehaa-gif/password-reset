import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import EmailInput from "../components/EmailInput";
import PasswordInput from "../components/PasswordInput";
import StatusAlert from "../components/StatusAlert";
import SubmitButton from "../components/SubmitButton";
import { loginUser } from "../services/api";
import { saveUser } from "../services/session";

// Login page. Shows a success message when coming back from a reset or sign-up.
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user } = await loginUser({ email, password });
      saveUser(user);
      navigate("/home");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      icon="bi-box-arrow-in-right"
      title="Welcome back"
      subtitle="Log in to your account"
      footer={<>Don't have an account? <Link to="/register" className="fw-medium">Sign up</Link></>}
    >
      <StatusAlert type="success" message={location.state?.notice} />
      <StatusAlert message={error} />
      <form onSubmit={handleSubmit} noValidate={false}>
        <EmailInput value={email} onChange={setEmail} autoFocus />
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} />
        <div className="text-end mb-3 small">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <SubmitButton loading={loading} loadingText="Logging in...">Log in</SubmitButton>
      </form>
    </AuthCard>
  );
}

export default LoginPage;
