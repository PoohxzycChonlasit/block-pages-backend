import { useState } from 'react';
import { ui } from '../shared/ui.js';

export function UserRow({ user, busy, onSave, onSetActive, onDelete }) {
  const [mode, setMode] = useState('');
  const [validation, setValidation] = useState('');
  const isAdmin = user.role === 'admin';

  function choose(nextMode) {
    setValidation('');
    setMode(nextMode);
  }

  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const username = fields.get('username').trim();

    if (username.length < 4 || username.length > 20) {
      setValidation('Enter a username with 4–20 characters.');
      return;
    }

    setValidation('');
    if (await onSave({ username, email: fields.get('email').trim() }))
      choose('');
  }

  return (
    <li className={ui.panel + ' grid min-w-0 gap-3'}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 wrap-anywhere">
          <h2 className="text-lg font-semibold">{user.username}</h2>
          <p className={ui.hint}>{user.email}</p>
        </div>
        <p className={ui.hint}>
          {isAdmin ? 'Super Admin' : 'General User'} ·{' '}
          {user.active ? 'Active' : 'Inactive'}
        </p>
      </div>

      {mode === 'edit' ? (
        <form className="grid gap-3" onSubmit={save}>
          <label className={ui.label}>
            Username
            <input
              className={ui.field}
              name="username"
              defaultValue={user.username}
              minLength={4}
              maxLength={20}
              required
            />
          </label>
          <label className={ui.label}>
            Email
            <input
              className={ui.field}
              name="email"
              type="email"
              defaultValue={user.email}
              maxLength={254}
              required
            />
          </label>
          {validation && (
            <p role="alert" className={ui.error}>
              {validation}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button className={ui.primary} disabled={busy}>
              Save changes
            </button>
            <button
              type="button"
              className={ui.secondary}
              disabled={busy}
              onClick={() => choose('')}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : mode === 'delete' || mode === 'deactivate' ? (
        <section
          className="grid gap-3 rounded-lg bg-amber-50 p-3"
          aria-label="Confirm account change"
        >
          <p>
            {mode === 'delete'
              ? 'Delete this account and all pages it owns? This cannot be undone.'
              : 'Deactivate this account and end its current sessions?'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={ui.secondary}
              disabled={busy}
              onClick={async () => {
                const changed =
                  mode === 'delete'
                    ? await onDelete()
                    : await onSetActive(false);
                if (changed) choose('');
              }}
            >
              {mode === 'delete' ? 'Confirm deletion' : 'Confirm deactivation'}
            </button>
            <button
              type="button"
              className={ui.secondary}
              disabled={busy}
              onClick={() => choose('')}
            >
              Cancel
            </button>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={ui.secondary}
            disabled={busy}
            onClick={() => choose('edit')}
          >
            Edit account
          </button>
          {!isAdmin && (
            <>
              <button
                type="button"
                className={user.active ? ui.secondary : ui.primary}
                disabled={busy}
                onClick={() =>
                  user.active ? choose('deactivate') : onSetActive(true)
                }
              >
                {user.active ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                className={ui.secondary + ' text-red-800'}
                disabled={busy}
                onClick={() => choose('delete')}
              >
                Delete account
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
