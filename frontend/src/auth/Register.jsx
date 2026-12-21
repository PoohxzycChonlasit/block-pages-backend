import { useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { AuthCard } from './AuthCard.jsx';

export function Register({ onCancel, onRegistered }) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function register(event) {
    event.preventDefault();
    if (submitting) return;

    const fields = new FormData(event.currentTarget);
    const username = fields.get('username').trim();
    const email = fields.get('email').trim();
    const password = fields.get('password');

    if (username.length < 4 || username.length > 20) {
      setError('Enter a username with 4–20 characters.');
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setError('Enter a password with 8–128 characters.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const account = await request('/register', {
        method: 'POST',
        body: { username, email, password }
      });
      onRegistered(account);
    } catch (error) {
      setError(
        error.status === 409
          ? 'An account already uses this email. Sign in or use another email.'
          : error.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      titleId="register-title"
      title="Create an account"
      description="A Super Admin must activate your account before you can sign in."
      action={
        <button
          type="button"
          className={ui.secondary}
          onClick={onCancel}
          disabled={submitting}
        >
          Back to sign in
        </button>
      }
    >
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}

      <form className="grid gap-3.5" onSubmit={register} aria-busy={submitting}>
        <div className="grid gap-1.5">
          <label htmlFor="register-username" className="{ui.label}">
            Username
          </label>
          <input
            className={ui.field}
            id="register-username"
            name="username"
            autoComplete="nickname"
            minLength={4}
            maxLength={20}
            aria-describedby="username-help"
            required
          />
          <span id="username-help" className={ui.hint}>
            4–20 characters
          </span>
        </div>
        <label className={ui.label}>
          Email
          <input
            className={ui.field}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </label>
        <div className="grid gap-1.5">
          <label htmlFor="register-password" className="{ui.label}">
            Password
          </label>
          <input
            className={ui.field}
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            aria-describedby="password-help"
            required
          />
          <span id="password-help" className={ui.hint}>
            8–128 characters
          </span>
        </div>
        <button className={ui.primary} disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthCard>
  );
}
