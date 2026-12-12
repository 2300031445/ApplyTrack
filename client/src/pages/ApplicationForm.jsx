import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Editor from '../components/applications/ApplicationForm.jsx';
import PageHeading from '../components/common/PageHeading.jsx';
import { RequestState } from '../components/common/Feedback.jsx';
import { useToast } from '../components/common/ToastNotification.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { applicationService } from '../services/applicationService.js';

function EditApplication({ id, save, cancel }) {
  const load = useCallback(signal => applicationService.get(id, signal), [id]);
  const request = useRequest(load);
  return <RequestState request={request}>{item => <Editor key={id} item={item} save={save} cancel={cancel} />}</RequestState>;
}

export default function ApplicationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const cancel = id ? `/applications/${id}` : '/applications';

  async function save(values) {
    const item = await applicationService.save(id, values);
    notify(id ? 'Application updated' : 'Application added');
    navigate(`/applications/${item._id}`);
  }

  return <><PageHeading title={id ? 'Edit application' : 'Add application'} />
    {id ? <EditApplication id={id} save={save} cancel={cancel} /> : <Editor save={save} cancel={cancel} />}
  </>;
}
