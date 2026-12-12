import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorMessage, LoadingSpinner } from '../components/common/Feedback.jsx';
import { errorMessage } from '../services/api.js';

export default function ProtectedRoute() {
  const auth = useAuth();
  const location = useLocation();
  if (auth.loading) return <LoadingSpinner label="Checking your session…" />;
  if (auth.error) return <ErrorMessage message={errorMessage(auth.error)} retry={auth.refresh} />;
  if (!auth.user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}
