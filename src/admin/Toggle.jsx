export default function Toggle({ on, label, onChange }) {
  return (
    <label className={`ad-toggle ${on ? 'on' : ''}`}>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <i /><span>{label}</span>
    </label>
  );
}
