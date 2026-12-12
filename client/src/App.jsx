import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './components/common/ToastNotification.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { LoadingSpinner } from './components/common/Feedback.jsx';
import Applications from './pages/Applications.jsx';
import ApplicationForm from './pages/ApplicationForm.jsx';
import ApplicationDetails from './pages/ApplicationDetails.jsx';
import Interviews from './pages/Interviews.jsx';

import Settings from './pages/Settings.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Analytics = lazy(() => import('./pages/Analytics.jsx'));

export default function App() {
  return <AuthProvider><ToastProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Suspense fallback={<LoadingSpinner />}><Dashboard /></Suspense>} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/applications/new" element={<ApplicationForm />} />
        <Route path="/applications/:id/edit" element={<ApplicationForm />} />
        <Route path="/applications/:id" element={<ApplicationDetails />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/analytics" element={<Suspense fallback={<LoadingSpinner />}><Analytics /></Suspense>} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></ToastProvider></AuthProvider>;
}
