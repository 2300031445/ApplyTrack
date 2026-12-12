import { useCallback, useState } from 'react';
import { Dialog } from '../common/ConfirmationModal.jsx';
import { Field, SelectField } from '../common/Fields.jsx';
import { ErrorMessage, LoadingSpinner } from '../common/Feedback.jsx';
import { applicationService } from '../../services/applicationService.js';
import { errorMessage, fieldErrors } from '../../services/api.js';
import { useRequest } from '../../hooks/useRequest.js';
import { interviewTypes, localInputDate } from '../../utils/data.js';

function ApplicationPicker({ control }) {
  const load = useCallback(async signal => {
    const applications = [];
    for (let page = 1; ; page++) {
      const result = await applicationService.list({ page, limit: 100, sortBy: 'company', order: 'asc' }, signal);
      applications.push(...result.items);
      if (page >= result.totalPages) return applications;
    }
  }, []);
  const { data, error, loading, reload } = useRequest(load);
  if (loading) return <LoadingSpinner label="Loading applications…" />;
  if (error) return <ErrorMessage message={error} retry={reload} />;
  return <select {...control}><option value="">{data.length ? 'Select an application' : 'Add an application first'}</option>
    {data.map(item => <option key={item._id} value={item._id}>{item.company} · {item.role}</option>)}
  </select>;
}

export default function InterviewForm({ item, application, close, save }) {
  const locked = item?.applicationId || application;
  const [values, setValues] = useState({
    applicationId: locked?._id || '', round: item?.round || '', interviewType: item?.interviewType || '',
    scheduledAt: item ? localInputDate(item.scheduledAt) : '', meetingLink: item?.meetingLink || '', notes: item?.notes || ''
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function field(name) {
    return { name, value: values[name], error: errors[name], onChange: event => {
      setValues(previous => ({ ...previous, [name]: event.target.value }));
      setErrors(previous => ({ ...previous, [name]: undefined }));
    }};
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const next = {};
    if (!values.applicationId) next.applicationId = 'Select an application';
    if (!values.round.trim()) next.round = 'Enter an interview round';
    if (!values.interviewType) next.interviewType = 'Select an interview type';
    const time = new Date(values.scheduledAt);
    if (!Number.isFinite(time.getTime()) || localInputDate(time) !== values.scheduledAt) next.scheduledAt = 'Enter a valid local date and time';
    if (values.meetingLink.trim() && !/^https?:\/\/\S+$/i.test(values.meetingLink.trim())) next.meetingLink = 'Enter an HTTP or HTTPS URL';
    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const scheduledAt = item && values.scheduledAt === localInputDate(item.scheduledAt) ? item.scheduledAt : time.toISOString();
      await save(item?._id, { ...values, scheduledAt });
    } catch (error) {
      setErrors(fieldErrors(error));
      setMessage(errorMessage(error));
    } finally { setBusy(false); }
  }

  return <Dialog title={item ? 'Edit interview' : 'Schedule interview'} onClose={close} busy={busy}>
    {message && <ErrorMessage message={message} />}
    <form onSubmit={submit} noValidate><fieldset className="field-stack" disabled={busy}>
      {locked ? <Field label="Application" value={`${locked.company} · ${locked.role}`} readOnly />
        : <Field label="Application" required {...field('applicationId')}>{control => <ApplicationPicker control={control} />}</Field>}
      <div className="form-grid">
        <Field label="Round" required placeholder="e.g. First technical round" maxLength={120} {...field('round')} />
        <SelectField label="Interview type" options={interviewTypes} required {...field('interviewType')} />
      </div>
      <Field label="Local date and time" type="datetime-local" required readOnly={!!item?.completedAt} {...field('scheduledAt')} />
      <Field label="Meeting link" type="url" maxLength={2048} placeholder="https://…" {...field('meetingLink')} />
      <Field label="Preparation notes" {...field('notes')}>{control => <textarea {...control} rows={3} maxLength={12000} />}</Field>
      <div className="form-actions"><button type="button" className="button secondary" onClick={close}>Cancel</button>
        <button className="button primary" type="submit">{busy ? 'Saving…' : item ? 'Save interview' : 'Schedule interview'}</button></div>
    </fieldset></form>
  </Dialog>;
}
