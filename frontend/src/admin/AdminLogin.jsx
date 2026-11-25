import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { apiErrorMessage } from '../services/api';
import { LoadingState } from '../components/States';

export default function AdminLogin() {
  const { admin, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <div className="admin-auth-loading"><LoadingState label="Checking administrator session…" /></div>;
  if (admin) return <Navigate to={admin.mustChangePassword ? '/admin/change-password' : '/admin'} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await login(email.trim(), password);
      navigate(result.mustChangePassword ? '/admin/change-password' : '/admin', { replace: true });
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Unable to sign in.'));
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-auth-page">
      <div className="auth-accent" aria-hidden="true"><i /><i /><i /></div>
      <div className="admin-auth-card">
        <div className="admin-auth-top">
          <Logo compact />
          <span className="secure-badge"><ShieldCheck size={13} /> Secure area</span>
        </div>
        <div className="admin-auth-heading">
          <span className="auth-lock"><LockKeyhole size={21} /></span>
          <h1>Administrator sign-in</h1>
          <p>Authorised access only. This area is for the website administrator to manage library content.</p>
        </div>
        <form onSubmit={submit} className="admin-auth-form">
          <label>
            <span>Administrator email</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter administrator email"
            />
          </label>
          <label>
            <span>Password</span>
            <div className="password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            <LockKeyhole size={16} /> {submitting ? 'Signing in…' : 'Sign in to dashboard'}
          </button>
        </form>
        <p className="admin-auth-note">
          Never share administrator credentials. Sessions expire automatically.
        </p>
        <Link to="/" className="admin-back-link"><ArrowLeft size={14} /> Back to the public library</Link>
      </div>
      <p className="admin-auth-footer">© 2026 SAMUEL EDUCATION HUB · Secure administrator access</p>
    </div>
  );
}
