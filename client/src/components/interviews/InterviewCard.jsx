import { CalendarDays, CheckCircle2, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { localDateTimeLabel } from '../../utils/data.js';

export default function InterviewCard({ item, edit, remove, complete, busy, compact = false }) {
  const application = item.applicationId;
  return <article className={`interview-card ${compact ? 'compact' : ''}`}>
    <div className="card-row"><div className="interview-title">
      <span className="metric-icon"><CalendarDays size={19} /></span>
      <div><Link className="entity-link" to={`/applications/${application._id}`}>{application.company}</Link>
        <div className="muted">{application.role}</div></div>
    </div>{item.completedAt && <span className="status-badge status-offer">Completed</span>}</div>
    <div className="interview-meta"><strong>{item.round}</strong><span>{item.interviewType}</span>
      <time dateTime={item.scheduledAt}>{localDateTimeLabel(item.scheduledAt)}</time></div>
    {item.notes && <p className="preformatted">{item.notes}</p>}
    {item.meetingLink && <a className="text-link" href={item.meetingLink} target="_blank" rel="noreferrer">Meeting link <ExternalLink size={14} /></a>}
    {!compact && <div className="item-actions">
      {!item.completedAt && Date.parse(item.scheduledAt) <= Date.now() &&
        <button className="button secondary" disabled={busy} onClick={() => complete(item)}><CheckCircle2 size={16} />Mark complete</button>}
      <button className="icon-button" aria-label={`Edit ${item.round}`} onClick={() => edit(item)} disabled={busy}><Pencil size={17} /></button>
      <button className="icon-button danger-text" aria-label={`Delete ${item.round}`} onClick={() => remove(item)} disabled={busy}><Trash2 size={17} /></button>
    </div>}
  </article>;
}
