import { Briefcase, CircleAlert, LoaderCircle } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading…' }) {
  return <div className="feedback" role="status"><LoaderCircle className="spinner" size={20} />{label}</div>;
}

export function ErrorMessage({ message, retry }) {
  return <div className="feedback error-message" role="alert">
    <CircleAlert size={19} /><span>{message}</span>{retry && <button className="button secondary" onClick={retry}>Try again</button>}
  </div>;
}

export function EmptyState({ title, description, action, icon: Icon = Briefcase }) {
  return <div className="empty-state">
    <div className="empty-icon"><Icon size={21} /></div>
    <h3>{title}</h3>{description && <p>{description}</p>}{action}
  </div>;
}

export function RequestState({ request, children }) {
  if (request.loading) return <LoadingSpinner />;
  if (request.error) return <ErrorMessage message={request.error} retry={request.reload} />;
  return children(request.data);
}
