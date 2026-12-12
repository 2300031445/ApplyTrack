import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Field, SelectField } from '../common/Fields.jsx';
import { ErrorMessage } from '../common/Feedback.jsx';
import { employmentTypes, localInputDate, sources, statuses } from '../../utils/data.js';
import { errorMessage, fieldErrors } from '../../services/api.js';

export default function ApplicationForm({ item, cancel, save }) {
  const [values, setValues] = useState({
    company: item?.company || '', role: item?.role || '', location: item?.location || '',
    employmentType: item?.employmentType || '', source: item?.source || '', jobUrl: item?.jobUrl || '',
    applicationDate: item?.applicationDate?.slice(0, 10) || localInputDate().slice(0, 10),
    status: item?.status || 'Applied', description: item?.description || '', notes: item?.notes || ''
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
    if (!values.company.trim()) next.company = 'Enter a company';
    if (!values.role.trim()) next.role = 'Enter a job role';
    if (!values.applicationDate) next.applicationDate = 'Enter an application date';
    if (!values.status) next.status = 'Select a status';
    if (values.jobUrl.trim() && !/^https?:\/\/\S+$/i.test(values.jobUrl.trim())) next.jobUrl = 'Enter an HTTP or HTTPS URL';
    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await save(values); }
    catch (error) { setErrors(fieldErrors(error)); setMessage(errorMessage(error)); }
    finally { setBusy(false); }
  }

  return <form className="panel editor" noValidate onSubmit={submit}>
    {message && <ErrorMessage message={message} />}
    <fieldset className="fieldset-sections" disabled={busy}>
      <section><h2>Job information</h2><div className="form-grid">
        <Field label="Company" required maxLength={160} {...field('company')} />
        <Field label="Job role" required maxLength={160} {...field('role')} />
        <Field label="Location" maxLength={160} {...field('location')} />
        <SelectField label="Employment type" options={employmentTypes} {...field('employmentType')} />
        <Field label="Job posting URL" type="url" maxLength={2048} placeholder="https://example.com/job" {...field('jobUrl')} />
      </div></section>
      <section><h2>Application information</h2><div className="form-grid">
        <Field label="Application date" type="date" required {...field('applicationDate')} />
        <SelectField label="Status" required options={statuses} {...field('status')} />
        <SelectField label="Application source" options={sources} {...field('source')} />
      </div></section>
      <section><h2>Job description</h2><Field label="Description" {...field('description')}>
        {control => <textarea {...control} rows={4} maxLength={12000} />}
      </Field></section>
      <section><h2>Personal notes</h2><Field label="Notes" {...field('notes')}>
        {control => <textarea {...control} rows={4} maxLength={12000} />}
      </Field></section>
      <div className="form-actions"><Link className="button secondary" to={cancel}>Cancel</Link>
        <button className="button primary" type="submit">{busy ? 'Saving…' : 'Save application'}</button>
      </div>
    </fieldset>
  </form>;
}
