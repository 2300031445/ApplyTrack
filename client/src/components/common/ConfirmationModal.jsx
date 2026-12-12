import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function Dialog({ title, children, onClose, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className="dialog" aria-label={title} onCancel={event => {
    event.preventDefault();
    if (!busy) onClose();
  }}>
    <div className="dialog-header"><h2>{title}</h2><button className="icon-button" aria-label="Close dialog" disabled={busy} onClick={onClose}><X size={20} /></button></div>
    {children}
  </dialog>;
}

export function ConfirmationModal({ title, children, onClose, onConfirm, busy }) {
  return <Dialog title={title} onClose={onClose} busy={busy}>
    <p className="muted">{children}</p>
    <div className="form-actions">
      <button className="button secondary" disabled={busy} onClick={onClose}>Cancel</button>
      <button className="button danger" disabled={busy} onClick={onConfirm}>{busy ? 'Deleting…' : 'Delete'}</button>
    </div>
  </Dialog>;
}
