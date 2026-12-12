import { useCallback, useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import PageHeading from '../components/common/PageHeading.jsx';
import { EmptyState, RequestState } from '../components/common/Feedback.jsx';
import InterviewManagement from '../components/interviews/InterviewManagement.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { interviewService } from '../services/interviewService.js';

export default function Interviews() {
  const [when, setWhen] = useState('upcoming');
  const [editor, setEditor] = useState(null);
  const load = useCallback(signal => interviewService.list({ when }, signal), [when]);
  const request = useRequest(load);
  return <>
    <PageHeading title="Interviews" description="Manage your interview schedule and preparation."
      actions={<button className="button primary" onClick={() => setEditor('new')}><Plus size={18} />Schedule interview</button>} />
    <div className="segmented" role="group" aria-label="Interview time">
      {['upcoming', 'past'].map(tab => <button key={tab} aria-pressed={when === tab} onClick={() => setWhen(tab)}>{tab === 'past' ? 'Past' : 'Upcoming'}</button>)}
    </div>
    <RequestState request={request}>{items => !items.length && <div className="panel"><EmptyState icon={CalendarDays}
      title={when === 'past' ? 'No past interviews' : 'No upcoming interviews'}
      description={when === 'past' ? 'Past and completed interviews appear here.' : 'Schedule an interview from here or from an application.'} /></div>}</RequestState>
    <InterviewManagement items={request.data || []} editor={editor} setEditor={setEditor} refresh={request.reload} />
  </>;
}
