export default function Card({ children, style, size = 'md' }) {
  const cls = size === 'sm' ? 'card sm' : 'card';
  return (
    <div className={cls} style={style}>{children}</div>
  );
}