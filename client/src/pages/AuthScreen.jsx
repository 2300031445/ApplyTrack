import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/layout/Layout.jsx';
import { Field } from '../components/common/Fields.jsx';
import { ErrorMessage, LoadingSpinner } from '../components/common/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/common/ToastNotification.jsx';
import { errorMessage, fieldErrors } from '../services/api.js';

function PasswordField({ visible, toggle, ...props }) {
  const Icon = visible ? EyeOff : Eye;
  return <Field {...props}>{control => <div className="password-control">
    <input {...control} type={visible ? 'text' : 'password'} />
    <button type="button" className="icon-button" onClick={toggle} aria-label={`${visible ? 'Hide' : 'Show'} ${props.label.toLowerCase()}`}><Icon size={18} /></button>
  </div>}</Field>;
}

export default function AuthScreen({ register = false }) {
  const auth = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const target = location.state?.from || '/dashboard';
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirmation: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState({});
  const [busy, setBusy] = useState(false);

  function props(name) {
    return { name, value: form[name], error: errors[name], onChange: event => {
      setForm(previous => ({ ...previous, [name]: event.target.value }));
      setErrors(previous => ({ ...previous, [name]: undefined }));
    }};
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const next = {};
    if (register && !form.name.trim()) next.name = 'Enter your name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email';
    if (!form.password || (register && form.password.length < 8)) next.password = register ? 'Use at least 8 characters' : 'Enter your password';
    if (new TextEncoder().encode(form.password).length > 72) next.password = 'Use at most 72 bytes';
    if (register && form.password !== form.passwordConfirmation) next.passwordConfirmation = 'Passwords must match';
    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await auth.signIn(register ? form : { email: form.email, password: form.password }, register);
      notify(register ? 'Account created' : 'Signed in');
      navigate(target, { replace: true });
    } catch (error) {
      setErrors(fieldErrors(error));
      setMessage(errorMessage(error));
    } finally { setBusy(false); }
  }

  if (auth.loading) return <LoadingSpinner label="Checking your session…" />;
  if (auth.user) return <Navigate to={target} replace />;
  return <div className="auth-layout">
    <aside className="auth-brand"><Wordmark /><div><div className="clay-line" />
      <h1>Your career journey, organized.</h1>
      <p>Track job applications, prepare for interviews, and see your progress in one place.</p>
    </div></aside>
    <main className="auth-content"><div className="auth-form">
      <h2>{register ? 'Create your account' : 'Sign in to ApplyTrack'}</h2>
      {auth.expired && <ErrorMessage message="Your session expired. Sign in to continue." />}
      {message && <ErrorMessage message={message} />}
      <form noValidate onSubmit={submit}>
        <fieldset className="field-stack" disabled={busy}>
          {register && <Field label="Full name" required maxLength={100} autoComplete="name" {...props('name')} />}
          <Field label="Email" type="email" required autoComplete="email" {...props('email')} />
          {(register ? ['password', 'passwordConfirmation'] : ['password']).map(name =>
            <PasswordField key={name} label={name === 'password' ? 'Password' : 'Confirm password'} required
              autoComplete={register ? 'new-password' : 'current-password'} visible={visible[name]}
              toggle={() => setVisible(state => ({ ...state, [name]: !state[name] }))} {...props(name)} />)}
          <button className="button primary" type="submit">{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </fieldset>
      </form>
      <p>{register ? 'Already have an account?' : 'New to ApplyTrack?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
    </div></main>
  </div>;
}
