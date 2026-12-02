import { useState } from "react";

// Password field with a show / hide button
function PasswordInput({ id, label, value, onChange, autoComplete = "current-password", invalid, feedback }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label small fw-medium">{label}</label>
      <div className="input-group has-validation">
        <span className="input-group-text bg-white"><i className="bi bi-lock" aria-hidden="true"></i></span>
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={`form-control ${invalid ? "is-invalid" : ""}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required
        />
        <button
          type="button"
          className="btn btn-outline-secondary btn-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          <i className={`bi ${visible ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"></i>
        </button>
        {invalid && feedback && <div className="invalid-feedback">{feedback}</div>}
      </div>
    </div>
  );
}

export default PasswordInput;
