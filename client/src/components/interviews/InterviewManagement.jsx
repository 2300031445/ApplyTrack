import { useState } from 'react';
import InterviewCard from './InterviewCard.jsx';
import InterviewForm from './InterviewForm.jsx';
import { ConfirmationModal } from '../common/ConfirmationModal.jsx';
import { useToast } from '../common/ToastNotification.jsx';
import { interviewService } from '../../services/interviewService.js';
import { errorMessage } from '../../services/api.js';

export default function InterviewManagement({ items, application, editor, setEditor, refresh }) {
  const [deletion, setDeletion] = useState(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  async function save(id, data) {
    await interviewService.save(id, data);
    notify(id ? 'Interview updated' : 'Interview scheduled');
    setEditor(null);
    refresh();
  }

  async function perform(operation, message) {
    setBusy(true);
    try {
      await operation();
      notify(message);
      setDeletion(null);
      refresh();
    } catch (error) {
      notify(errorMessage(error), 'error');
    } finally { setBusy(false); }
  }

  return <>
    {!!items.length && <div className="interview-grid">{items.map(item => <InterviewCard key={item._id} item={item} busy={busy}
      edit={setEditor} remove={setDeletion}
      complete={record => perform(() => interviewService.complete(record._id), 'Interview marked complete')} />)}</div>}
    {editor && <InterviewForm application={application} item={editor === 'new' ? null : editor} close={() => setEditor(null)} save={save} />}
    {deletion && <ConfirmationModal title="Delete interview?" onClose={() => setDeletion(null)} busy={busy}
      onConfirm={() => perform(() => interviewService.remove(deletion._id), 'Interview deleted')}>
      The {deletion.round} interview and its preparation notes will be deleted.
    </ConfirmationModal>}
  </>;
}
