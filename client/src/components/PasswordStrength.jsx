// Shows how strong a password is (length, upper case, numbers, symbols)
function getStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const LEVELS = [
  { label: "Too short", color: "bg-danger", width: 15 },
  { label: "Weak", color: "bg-danger", width: 30 },
  { label: "Fair", color: "bg-warning", width: 55 },
  { label: "Good", color: "bg-info", width: 75 },
  { label: "Strong", color: "bg-success", width: 90 },
  { label: "Very strong", color: "bg-success", width: 100 },
];

function PasswordStrength({ password }) {
  if (!password) return null;
  const level = password.length < 6 ? LEVELS[0] : LEVELS[getStrength(password)];
  return (
    <div className="mb-3" aria-live="polite">
      <div className="progress strength-bar">
        <div className={`progress-bar ${level.color}`} style={{ width: `${level.width}%` }}></div>
      </div>
      <small className="text-secondary">Strength: {level.label}</small>
    </div>
  );
}

export default PasswordStrength;
