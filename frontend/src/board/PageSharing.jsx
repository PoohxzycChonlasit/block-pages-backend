import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
export function PageSharing({ pageId, token, onAuthExpired }) {
  const path = '/pages/' + encodeURIComponent(pageId) + '/shares';
  const [open, setOpen] = useState(false);
  const [shares, setShares] = useState(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    request(path, { token, signal: controller.signal })
      .then(setShares)
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) onAuthExpired();
        else setError(failure.message);
      });
    return () => controller.abort();
  }, [open, path, token, onAuthExpired]);
  async function changeShare(method, who, access) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await request(path + '/' + encodeURIComponent(who), {
        token,
        method,
        body: access ? { role: access } : undefined
      });
      setShares(await request(path, { token }));
      setNotice(method === 'DELETE' ? 'Access removed.' : 'Page access saved.');
      setEmail('');
    } catch (failure) {
      if (failure.status === 401) onAuthExpired();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details
      className="rounded-xl border border-emerald-100 p-4"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className={ui.focus + ' cursor-pointer font-medium'}>
        Share page
      </summary>
      <div className="mt-4 grid gap-4">
        <p className={ui.hint}>
          Editors can change blocks. Viewers can only read. Enter the email of
          an active account.
        </p>
        <form
          className="grid items-end gap-2 sm:grid-cols-[1fr_auto_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (email.trim()) changeShare('PUT', email.trim(), role);
          }}
        >
          <label className={ui.label}>
            Account email
            <input
              className={ui.field}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className={ui.label}>
            Role
            <select
              className={ui.field}
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
          </label>
          <button className={ui.primary} disabled={busy || !email.trim()}>
            Save access
          </button>
        </form>
        {notice && (
          <p role="status" className={ui.hint}>
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className={ui.error}>
            {error}
          </p>
        )}
        {!shares && !error && open && (
          <p role="status" className={ui.hint}>
            Loading page access...
          </p>
        )}
        {shares?.length === 0 && (
          <p className={ui.hint}>No one else has access.</p>
        )}
        {!!shares?.length && (
          <ul className="grid gap-2">
            {shares.map((share) => (
              <li
                key={share.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-100 p-3"
              >
                <span className="min-w-0 wrap-anywhere">
                  {share.username} / {share.role}{' '}
                  <span className={ui.hint}>({share.email})</span>
                </span>
                <button
                  type="button"
                  className={ui.secondary}
                  disabled={busy}
                  aria-label={'Remove access for ' + share.username}
                  onClick={() => changeShare('DELETE', share.id)}
                >
                  Remove access
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
