// Bootstrap alert for success / error messages. Renders nothing when there is no message.
const ICONS = {
  success: "bi-check-circle-fill",
  danger: "bi-exclamation-triangle-fill",
  warning: "bi-clock-history",
  info: "bi-info-circle-fill",
};

function StatusAlert({ type = "danger", message, children }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type} d-flex gap-2 align-items-start small`} role="alert">
      <i className={`bi ${ICONS[type]} flex-shrink-0 mt-1`} aria-hidden="true"></i>
      <div>
        {message}
        {children}
      </div>
    </div>
  );
}

export default StatusAlert;
