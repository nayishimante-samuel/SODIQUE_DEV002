import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { apiErrorMessage } from '../services/api';

export default function AdminChangePassword() {
  const { admin, loading, changePassword, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ current: false, next: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <div className="admin-auth-loading"><span className="loading-state">Loading…</span></div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.newPassword !== form.confirmPassword) {
      setError('The new password and confirmation do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(form.currentPassword, form.newPassword);
      navigate('/admin', { replace: true });
    } catch (requestError) {
      setError(apiErrorMessage(requestError, 'Password could not be changed.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-auth-page password-page">
      <div className="auth-accent" aria-hidden="true"><i /><i /><i /></div>
      <div className="admin-auth-card password-card">
        <div className="admin-auth-top">
          <Logo compact />
          <span className="secure-badge"><ShieldCheck size={13} /> Protected</span>
        </div>
        <div className="admin-auth-heading">
          <span className="auth-lock"><KeyRound size={21} /></span>
          <h1>{admin.mustChangePassword ? 'Change your temporary password' : 'Change administrator password'}</h1>
          <p>
            {admin.mustChangePassword
              ? 'For security, you must replace the initial temporary password before opening the dashboard.'
              : `Signed in as ${admin.email}. Choose a strong new password.`}
          </p>
        </div>
        <form onSubmit={submit} className="admin-auth-form">
          <label>
            <span>Current password</span>
            <div className="password-wrap">
              <input
                type={show.current ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={update('currentPassword')}
                placeholder="Current temporary or existing password"
              />
              <button type="button" onClick={() => setShow((value) => ({ ...value, current: !value.current }))} aria-label="Toggle current password visibility">
                {show.current ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          <label>
            <span>New password</span>
            <div className="password-wrap">
              <input
                type={show.next ? 'text' : 'password'}
                required
                minLength={10}
                autoComplete="new-password"
                value={form.newPassword}
                onChange={update('newPassword')}
                placeholder="At least 10 characters"
              />
              <button type="button" onClick={() => setShow((value) => ({ ...value, next: !value.next }))} aria-label="Toggle new password visibility">
                {show.next ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          <label>
            <span>Confirm new password</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              placeholder="Repeat the new password"
            />
          </label>
          <div className="password-rules">
            <strong>Password requirements</strong>
            <span><CheckCircle2 size={13} /> At least 10 characters</span>
            <span><CheckCircle2 size={13} /> Upper and lowercase letters</span>
            <span><CheckCircle2 size={13} /> At least one number</span>
            <span><CheckCircle2 size={13} /> At least one special character</span>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            <KeyRound size={16} /> {submitting ? 'Updating password…' : 'Save new password'}
          </button>
        </form>
        <div className="admin-auth-bottom">
          <button type="button" onClick={handleLogout}><LogOut size={14} /> Sign out</button>
          <Link to="/">Public library</Link>
        </div>
      </div>
    </div>
  );
}
