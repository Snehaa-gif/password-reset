import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";

// Any unknown address
function NotFoundPage() {
  return (
    <AuthCard icon="bi-signpost-split" title="Page not found" subtitle="The page you're looking for doesn't exist.">
      <Link to="/login" className="btn btn-primary w-100 py-2">Go to login</Link>
    </AuthCard>
  );
}

export default NotFoundPage;
