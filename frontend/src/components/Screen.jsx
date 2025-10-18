export default function Screen({ title, subtitle, children, maxWidth }) {
  return (
    <div className="screen" style={maxWidth ? { maxWidth } : undefined}>
      {title && <h1 className="title">{title}</h1>}
      {subtitle && <p className="subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}