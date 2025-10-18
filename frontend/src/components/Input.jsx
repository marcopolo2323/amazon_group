export default function Input({ label, error, ...props }) {
  return (
    <div className="stack" style={{ gap: 6 }}>
      {label && <label className="label" style={{ fontSize: 14 }}>{label}</label>}
      <input className="input" {...props} />
      {error && <span className="error" style={{ color: '#ef4444', fontSize: 12 }}>{error}</span>}
    </div>
  );
}