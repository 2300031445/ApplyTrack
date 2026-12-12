import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState } from '../common/Feedback.jsx';

const colors = ['#5279A6', '#8667A1', '#AC7F39', '#47745B', '#AA5952', '#747C74'];

function monthLabel(value) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' })
    .format(new Date(`${value}-01T00:00:00Z`));
}

export function StatusChart({ rows }) {
  const slices = rows.map((row, index) => ({ ...row, color: colors[index] })).filter(row => row.count);
  return <section className="panel panel-padding chart-panel">
    <h2>Applications by status</h2>
    {slices.length ? <div className="status-chart">
      <div className="donut" aria-hidden="true"><ResponsiveContainer width="100%" height={205}>
        <PieChart><Pie isAnimationActive={false} data={slices} dataKey="count" nameKey="label" innerRadius="59%" outerRadius="83%" strokeWidth={2}>
          {slices.map(row => <Cell key={row.label} fill={row.color} />)}
        </Pie><Tooltip /></PieChart>
      </ResponsiveContainer></div>
      <ul className="chart-legend">{rows.map((row, index) => <li key={row.label}>
        <span className="legend-dot" style={{ backgroundColor: colors[index] }} /><span>{row.label}</span><strong>{row.count}</strong>
      </li>)}</ul>
    </div> : <EmptyState title="No status data yet" description="Your applications will appear here by stage." />}
  </section>;
}

export function ActivityChart({ rows, title = 'Monthly application activity' }) {
  const data = rows.map(row => ({ ...row, label: monthLabel(row.month) }));
  return <section className="panel panel-padding chart-panel">
    <h2>{title}</h2>
    {data.some(row => row.count) ? <>
      <div className="activity-chart" aria-hidden="true"><ResponsiveContainer width="100%" height={235}>
        <BarChart data={data} margin={{ top: 12, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e4e7e2" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#555f58' }} minTickGap={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#555f58' }} />
          <Tooltip cursor={{ fill: '#f3f0e8' }} />
          <Bar isAnimationActive={false} dataKey="count" name="Applications" fill="#47745B" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer></div>
      <details className="chart-data"><summary>View monthly totals</summary><ul>
        {data.map(row => <li key={row.month}>{row.label} <strong>{row.count}</strong></li>)}
      </ul></details>
    </> : <EmptyState title="No application activity" description="Application dates determine the activity shown here." />}
  </section>;
}

export function Distribution({ title, rows, accent = false }) {
  const max = Math.max(1, ...rows.map(row => row.count));
  return <section className="panel panel-padding"><h2>{title}</h2>
    {rows.some(row => row.count) ? <ul className={`distribution ${accent ? 'accent' : ''}`}>
      {rows.map(row => <li key={row.label}><span>{row.label}</span><span className="bar-track" aria-hidden="true">
        <span style={{ width: `${row.count / max * 100}%` }} /></span><strong>{row.count}</strong></li>)}
    </ul> : <EmptyState title="No applications to show" />}
  </section>;
}
