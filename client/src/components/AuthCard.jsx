// Centered card used by every page: icon, title, subtitle and the page content
function AuthCard({ icon, title, subtitle, children, footer }) {
  return (
    <main className="container d-flex align-items-center justify-content-center min-vh-100 py-5">
      <div className="card auth-card w-100">
        <div className="card-body p-4 p-sm-5">
          <div className="text-center mb-4">
            <div className="auth-icon mx-auto mb-3" aria-hidden="true">
              <i className={`bi ${icon}`}></i>
            </div>
            <h1 className="h4 fw-semibold mb-1">{title}</h1>
            {subtitle && <p className="text-secondary small mb-0">{subtitle}</p>}
          </div>
          {children}
        </div>
        {footer && <div className="card-footer bg-transparent border-0 text-center pb-4 small">{footer}</div>}
      </div>
    </main>
  );
}

export default AuthCard;
