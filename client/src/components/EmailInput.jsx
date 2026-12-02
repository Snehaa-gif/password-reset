// Email field with an envelope icon
function EmailInput({ value, onChange, autoFocus = false }) {
  return (
    <div className="mb-3">
      <label htmlFor="email" className="form-label small fw-medium">Email address</label>
      <div className="input-group">
        <span className="input-group-text bg-white"><i className="bi bi-envelope" aria-hidden="true"></i></span>
        <input
          id="email"
          type="email"
          className="form-control"
          placeholder="you@example.com"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="email"
          autoFocus={autoFocus}
          required
        />
      </div>
    </div>
  );
}

export default EmailInput;
