import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import EmailInput from "../components/EmailInput";
import PasswordInput from "../components/PasswordInput";
import PasswordStrength from "../components/PasswordStrength";
import StatusAlert from "../components/StatusAlert";
import SubmitButton from "../components/SubmitButton";
import { registerUser } from "../services/api";

// Sign-up page, so there is an account to reset
function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    setLoading(true);
    try {
      const data = await registerUser({ name, email, password });
      navigate("/login", { state: { notice: data.message, email: data.user.email } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      icon="bi-person-plus"
      title="Create an account"
      subtitle="It only takes a minute"
      footer={<>Already have an account? <Link to="/login" className="fw-medium">Log in</Link></>}
    >
      <StatusAlert message={error} />
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="name" className="form-label small fw-medium">Full name</label>
          <div className="input-group">
            <span className="input-group-text bg-white"><i className="bi bi-person" aria-hidden="true"></i></span>
            <input id="name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required minLength={2} autoFocus />
          </div>
        </div>
        <EmailInput value={email} onChange={setEmail} />
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordStrength password={password} />
        <SubmitButton loading={loading} loadingText="Creating account...">Sign up</SubmitButton>
      </form>
    </AuthCard>
  );
}

export default RegisterPage;
