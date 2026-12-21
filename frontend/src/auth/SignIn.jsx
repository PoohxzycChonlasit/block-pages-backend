import { useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { AuthCard } from './AuthCard.jsx';

export function SignIn({
  notice,
  initialEmail,
  onDismissNotice,
  onSignIn,
  onRegister
}) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function signIn(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    setError('');
    onDismissNotice();
    setSubmitting(true);

    try {
      const nextSession = await request('/login', {
        method: 'POST',
        body: {
          email: fields.get('email').trim(),
          password: fields.get('password')
        }
      });
      onSignIn(nextSession);
    } catch (error) {
      setError(
        error.status === 401
          ? 'Sign-in failed. Check your credentials and whether the account is active.'
          : error.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      titleId="login-title"
      title="Sign in to your board"
      description="Use an active account to open your workspace."
      action={
        <button
          type="button"
          className={ui.secondary}
          onClick={onRegister}
          disabled={submitting}
        >
          Register an account
        </button>
      }
    >
      {notice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}

      <form className="grid gap-3.5" onSubmit={signIn} aria-busy={submitting}>
        <label className={ui.label}>
          Email
          <input
            className={ui.field}
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={initialEmail}
            maxLength={254}
            required
          />
        </label>
        <label className={ui.label}>
          Password
          <input
            className={ui.field}
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            maxLength={128}
            required
          />
        </label>
        <button className={ui.primary} disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </AuthCard>
  );
}
