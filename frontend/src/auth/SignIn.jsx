import { useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';

export function SignIn({ notice, onDismissNotice, onSignIn }) {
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
        body: { email: fields.get('email'), password: fields.get('password') }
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
    <main className="grid min-h-dvh place-items-center p-4">
      <section
        className={ui.panel + ' grid w-full max-w-md gap-4'}
        aria-labelledby="login-title"
      >
        <p className={ui.eyebrow}>Block Pages</p>
        <h1 id="login-title" className={ui.title}>
          Sign in to your board
        </h1>
        <p className={ui.muted}>
          Use an active account. For a local demo, use one of the accounts you
          seeded.
        </p>
        {notice && <p role="status">{notice}</p>}
        {error && (
          <p className={ui.error} role="alert">
            {error}
          </p>
        )}

        <form className="grid gap-4" onSubmit={signIn}>
          <label className={ui.label}>
            Email
            <input
              className={ui.field}
              name="email"
              type="email"
              autoComplete="username"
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
              required
            />
          </label>
          <button className={ui.primary} disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className={ui.hint}>
          After signing in, create or open a page and add a text block.
        </p>
      </section>
    </main>
  );
}
