import { useState } from 'react';
import { Board } from './Board.jsx';
import { request } from './api.js';

export function App() {
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function signIn(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const nextSession = await request('/login', {
        method: 'POST',
        body: { email: fields.get('email'), password: fields.get('password') }
      });
      setSession(nextSession);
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

  if (session) {
    return (
      <Board
        key={session.token}
        session={session}
        onSignOut={(message = '') => {
          setNotice(message);
          setSession(null);
        }}
      />
    );
  }

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <p className="eyebrow">Block Pages</p>
        <h1 id="login-title">Sign in to your board</h1>
        <p className="muted">
          Use an active account. For a local demo, use one of the accounts you
          seeded.
        </p>
        {notice && <p role="status">{notice}</p>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <form className="stack" onSubmit={signIn}>
          <label>
            Email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="hint">
          Sign in → open or create a page → add a text block.
        </p>
      </section>
    </main>
  );
}
