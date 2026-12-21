import { useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';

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
    <main className="grid min-h-dvh place-items-center p-4">
      <section
        className={ui.panel + ' grid w-full max-w-md gap-4'}
        aria-labelledby="register-title"
      >
        <p className={ui.eyebrow}>Block Pages</p>
        <h1 id="register-title" className={ui.title}>
          Create an account
        </h1>
        <p className={ui.muted}>
          A Super Admin must activate your account before you can sign in.
        </p>
        {error && (
          <p role="alert" className={ui.error}>
            {error}
          </p>
        )}

        <form className="grid gap-4" onSubmit={register} aria-busy={submitting}>
          <label className={ui.label}>
            Username
            <input
              className={ui.field}
              name="username"
              autoComplete="nickname"
              minLength={4}
              maxLength={20}
              aria-describedby="username-help"
              required
            />
          </label>
          <span id="username-help" className={ui.hint}>
            4–20 characters
          </span>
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
          <label className={ui.label}>
            Password
            <input
              className={ui.field}
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              aria-describedby="password-help"
              required
            />
          </label>
          <span id="password-help" className={ui.hint}>
            8–128 characters
          </span>
          <button className={ui.primary} disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <button
          type="button"
          className={ui.secondary}
          onClick={onCancel}
          disabled={submitting}
        >
          Back to sign in
        </button>
      </section>
    </main>
  );
}
