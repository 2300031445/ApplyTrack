import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge.jsx';
import { dateLabel } from '../../utils/data.js';

function ItemActions({ item, onDelete }) {
  const path = `/applications/${item._id}`;
  return <div className="item-actions">
    <Link className="icon-button" to={path} aria-label={`View ${item.company}`} title="View"><Eye size={17} /></Link>
    <Link className="icon-button" to={`${path}/edit`} aria-label={`Edit ${item.company}`} title="Edit"><Pencil size={16} /></Link>
    <button className="icon-button danger-text" aria-label={`Delete ${item.company}`} title="Delete" onClick={() => onDelete(item)}><Trash2 size={17} /></button>
  </div>;
}

export function ApplicationCard({ item, onDelete }) {
  return <article className="application-card">
    <div className="card-row"><div><Link className="entity-link" to={`/applications/${item._id}`}>{item.company}</Link><div className="muted">{item.role}</div></div><StatusBadge status={item.status} /></div>
    <dl className="card-meta">
      <div><dt>Employment type</dt><dd>{item.employmentType || '—'}</dd></div>
      <div><dt>Source</dt><dd>{item.source || '—'}</dd></div>
      <div><dt>Applied on</dt><dd>{dateLabel(item.applicationDate)}</dd></div>
    </dl>
    {onDelete && <ItemActions item={item} onDelete={onDelete} />}
  </article>;
}

export default function ApplicationTable({ items, onDelete }) {
  return <>
    <div className="table-wrap"><table className="application-table">
      <thead><tr><th>Company and role</th><th>Employment type</th><th>Source</th><th>Applied on</th><th>Status</th>{onDelete && <th>Actions</th>}</tr></thead>
      <tbody>{items.map(item => <tr key={item._id}>
        <td><Link className="entity-link" to={`/applications/${item._id}`}>{item.company}</Link><span className="table-role">{item.role}</span></td>
        <td>{item.employmentType || '—'}</td><td>{item.source || '—'}</td><td>{dateLabel(item.applicationDate)}</td>
        <td><StatusBadge status={item.status} /></td>{onDelete && <td><ItemActions item={item} onDelete={onDelete} /></td>}
      </tr>)}</tbody>
    </table></div>
    <div className="application-cards">{items.map(item => <ApplicationCard key={item._id} item={item} onDelete={onDelete} />)}</div>
  </>;
}
