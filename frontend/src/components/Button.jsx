export default function Button({ children, variant = 'primary', loading, disabled, ...props }) {
  const base = variant === 'secondary' ? 'btn secondary' : 'btn';
  return (
    <button className={base} disabled={disabled || loading} {...props}>
      {loading ? 'Cargando…' : children}
    </button>
  );
}