export default function MetricCard({ label, value, icon: Icon, color = 'green' }) {
  return <div className="panel metric-card"><span className={`metric-icon ${color}`}><Icon size={19} /></span>
    <span className="metric-label">{label}</span><strong>{value}</strong>
  </div>;
}
