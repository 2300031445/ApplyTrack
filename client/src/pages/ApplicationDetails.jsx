import { useCallback, useState } from 'react';
import { ArrowLeft, CalendarPlus, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeading from '../components/common/PageHeading.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { EmptyState, RequestState } from '../components/common/Feedback.jsx';
import { SelectField } from '../components/common/Fields.jsx';
import { ConfirmationModal } from '../components/common/ConfirmationModal.jsx';
import { useToast } from '../components/common/ToastNotification.jsx';
import InterviewManagement from '../components/interviews/InterviewManagement.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { dateLabel, statuses } from '../utils/data.js';
import { applicationService } from '../services/applicationService.js';
import { interviewService } from '../services/interviewService.js';
import { errorMessage } from '../services/api.js';

function Details({ item, reload }) {
  const id = item._id;
  const navigate = useNavigate();
  const notify = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editor, setEditor] = useState(null);
  const loadInterviews = useCallback(signal => interviewService.list({ applicationId: id }, signal), [id]);
  const interviews = useRequest(loadInterviews);

  async function run(operation, message, next) {
    setBusy(true);
    try {
      await operation();
      notify(message);
      next();
    } catch (error) { notify(errorMessage(error), 'error'); }
    finally { setBusy(false); }
  }

  return <>
    <Link className="back-link" to="/applications"><ArrowLeft size={17} />My Applications</Link>
    <PageHeading title={item.company} description={item.role} actions={<>
      <Link className="button secondary" to={`/applications/${id}/edit`}><Pencil size={16} />Edit</Link>
      <button className="button secondary danger-text" onClick={() => setConfirm(true)}><Trash2 size={16} />Delete</button>
    </>} />
    <div className="detail-grid">
      <section className="panel panel-padding"><div className="section-heading"><h2>Application information</h2><StatusBadge status={item.status} /></div>
        <dl className="detail-meta">
          <div><dt>Location</dt><dd>{item.location || '—'}</dd></div>
          <div><dt>Employment type</dt><dd>{item.employmentType || '—'}</dd></div>
          <div><dt>Source</dt><dd>{item.source || '—'}</dd></div>
          <div><dt>Applied on</dt><dd>{dateLabel(item.applicationDate)}</dd></div>
          <div><dt>Job posting</dt><dd>{item.jobUrl ? <a className="text-link" href={item.jobUrl} target="_blank" rel="noreferrer">Open job posting <ExternalLink size={14} /></a> : '—'}</dd></div>
        </dl>
      </section>
      <section className="panel panel-padding"><h2>Update status</h2>
        <SelectField label="Current status" options={statuses} value={item.status} disabled={busy} onChange={event => {
          if (event.target.value) run(() => applicationService.status(id, event.target.value), 'Status updated', reload);
        }} />
      </section>
    </div>
    <section className="panel panel-padding"><h2>Job description</h2><p className="preformatted">{item.description || 'No job description added.'}</p></section>
    <section className="panel panel-padding"><h2>Personal notes</h2><p className="preformatted">{item.notes || 'No personal notes added.'}</p></section>
    <section>
      <div className="section-heading"><h2>Interviews</h2><button className="button secondary" onClick={() => setEditor('new')}><CalendarPlus size={17} />Schedule interview</button></div>
      <RequestState request={interviews}>{rows => !rows.length && <div className="panel"><EmptyState title="No interviews scheduled" /></div>}</RequestState>
      <InterviewManagement items={interviews.data || []} application={item} editor={editor} setEditor={setEditor} refresh={interviews.reload} />
    </section>
    {confirm && <ConfirmationModal title="Delete application?" onClose={() => setConfirm(false)} busy={busy}
      onConfirm={() => run(() => applicationService.remove(id), 'Application deleted', () => navigate('/applications'))}>
      This application and all associated interviews will be deleted.
    </ConfirmationModal>}
  </>;
}

export default function ApplicationDetails() {
  const { id } = useParams();
  const load = useCallback(signal => applicationService.get(id, signal), [id]);
  const request = useRequest(load);
  return <RequestState request={request}>{item => <Details key={id} item={item} reload={request.reload} />}</RequestState>;
}
