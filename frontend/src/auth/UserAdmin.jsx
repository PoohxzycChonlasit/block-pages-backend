import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { UserRow } from './UserRow.jsx';

const userPath = (id) => '/users/' + encodeURIComponent(id);

export function UserAdmin({ session, onBack, onSignOut }) {
  const { token } = session;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    request('/users', { token, signal: controller.signal })
      .then((rows) => {
        if (!controller.signal.aborted) setUsers(rows);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401)
          onSignOut('Your session expired. Sign in again.');
        else {
          setLoadFailed(true);
          setError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [token, onSignOut, attempt]);

  function retry() {
    setLoading(true);
    setLoadFailed(false);
    setError('');
    setAttempt((value) => value + 1);
  }

  async function changeUser(user, method, body, message) {
    if (busyId) return false;
    setBusyId(user.id);
    setError('');
    setNotice('');

    try {
      const result = await request(userPath(user.id), { token, method, body });
      setUsers((rows) =>
        method === 'DELETE'
          ? rows.filter((row) => row.id !== user.id)
          : rows.map((row) =>
              row.id === user.id ? { ...row, ...result } : row
            )
      );
      setNotice(message);
      return true;
    } catch (error) {
      if (error.status === 401)
        onSignOut('Your session expired. Sign in again.');
      else if (error.status === 409)
        setError('That email is already used by another account.');
      else setError(error.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-5 sm:py-9">
      <header
        className={
          ui.panel + ' grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center'
        }
      >
        <div>
          <p className={ui.eyebrow}>Super Admin</p>
          <h1 className={ui.title}>Manage users</h1>
          <p className={ui.muted}>Activate or update accounts.</p>
        </div>
        <button
          type="button"
          className={ui.secondary + ' justify-self-start'}
          onClick={onBack}
          disabled={Boolean(busyId)}
        >
          Back to board
        </button>
      </header>

      {notice && (
        <p
          role="status"
          className="rounded-lg bg-emerald-100 px-3 py-2 text-emerald-900"
        >
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className={ui.panel}>
          Loading accounts...
        </p>
      ) : loadFailed ? (
        <button
          type="button"
          onClick={retry}
          className={ui.secondary + ' justify-self-start'}
        >
          Retry loading accounts
        </button>
      ) : users.length === 0 ? (
        <p className={ui.panel}>No accounts found.</p>
      ) : (
        <ul
          className="grid gap-3"
          aria-label="Accounts"
          aria-busy={Boolean(busyId)}
        >
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              busy={Boolean(busyId)}
              onSave={(details) =>
                changeUser(user, 'PATCH', details, 'Account details updated.')
              }
              onSetActive={(active) =>
                changeUser(
                  user,
                  'PATCH',
                  { active },
                  active ? 'Account activated.' : 'Account deactivated.'
                )
              }
              onDelete={() =>
                changeUser(user, 'DELETE', undefined, 'Account deleted.')
              }
            />
          ))}
        </ul>
      )}
    </main>
  );
}
