import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { clearUser, getUser } from "../services/session";

// Shown after a successful login, proving the (new) password works
function HomePage() {
  const navigate = useNavigate();
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;

  function logout() {
    clearUser();
    navigate("/login", { replace: true });
  }

  return (
    <AuthCard icon="bi-emoji-smile" title={`Hi, ${user.name}!`} subtitle="You're logged in.">
      <ul className="list-group list-group-flush mb-4 small">
        <li className="list-group-item px-0 d-flex justify-content-between">
          <span className="text-secondary"><i className="bi bi-person me-2" aria-hidden="true"></i>Name</span>
          <span className="fw-medium">{user.name}</span>
        </li>
        <li className="list-group-item px-0 d-flex justify-content-between">
          <span className="text-secondary"><i className="bi bi-envelope me-2" aria-hidden="true"></i>Email</span>
          <span className="fw-medium text-break">{user.email}</span>
        </li>
      </ul>
      <button type="button" className="btn btn-outline-primary w-100 py-2" onClick={logout}>
        <i className="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Log out
      </button>
      <p className="text-center small mt-3 mb-0">
        <Link to="/forgot-password">Reset your password</Link>
      </p>
    </AuthCard>
  );
}

export default HomePage;
