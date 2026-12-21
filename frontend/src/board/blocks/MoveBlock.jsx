import { useEffect, useMemo, useState } from 'react';
import { ui } from '../../shared/ui.js';
import { request } from '../../shared/api.js';
import { Placement } from './Placement.jsx';
import { flatten } from './model.js';

export function MoveBlock({
  block,
  page,
  pages,
  token,
  busy,
  onSave,
  onCancel,
  onAuthExpired
}) {
  const [targetId, setTargetId] = useState(page.id);
  const [target, setTarget] = useState(page);
  const [parent, setParent] = useState(block.parent ?? '');
  const [after, setAfter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const subtree = useMemo(() => flatten([block]), [block]);
  const excluded = new Set(subtree.map(({ block }) => block.id));
  const space = 3 - Math.max(...subtree.map(({ depth }) => depth));
  const destinations = [
    page,
    ...pages.filter((candidate) => candidate.id !== page.id)
  ];
  const blocked =
    target?.permissions?.canEdit === false ||
    target?.permissions?.write === false;

  useEffect(() => {
    if (targetId === page.id) return;
    const controller = new AbortController();
    request('/pages/' + encodeURIComponent(targetId), {
      token,
      signal: controller.signal
    })
      .then((next) => {
        if (!controller.signal.aborted) setTarget(next);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        if (e.status === 401) onAuthExpired?.();
        else setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [targetId, page.id, token, onAuthExpired]);

  function changePage(id) {
    setTargetId(id);
    setTarget(id === page.id ? page : null);
    setParent('');
    setAfter('');
    setLoading(id !== page.id);
    setError('');
  }

  return (
    <form
      className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!target || blocked || loading) return;
        onSave(
          '/blocks/' + encodeURIComponent(block.id) + '/move',
          'POST',
          {
            version: block.version,
            page: targetId,
            parent: parent || null,
            after: after || null
          },
          targetId === page.id
            ? 'Block moved.'
            : 'Block and its contents moved to ' + target.title + '.'
        );
      }}
    >
      <fieldset disabled={busy} className="grid gap-3">
        <legend className="mb-2 font-semibold">Move block</legend>
        <label className={ui.label}>
          Destination page
          <select
            className={ui.field}
            value={targetId}
            onChange={(event) => changePage(event.target.value)}
          >
            {destinations.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        {destinations.length === 1 && (
          <p className={ui.hint}>
            No other pages in the current page list. Load more pages in the
            sidebar if needed.
          </p>
        )}
        {loading && (
          <p role="status" className={ui.hint}>
            Loading destination...
          </p>
        )}
        {error && (
          <p role="alert" className={ui.error}>
            {error}
          </p>
        )}
        {blocked && (
          <p role="alert" className={ui.error}>
            You do not have permission to edit this destination.
          </p>
        )}
        {target && !blocked && (
          <Placement
            blocks={target.blocks}
            parent={parent}
            after={after}
            exclude={excluded}
            allowedDepth={space}
            onChange={(p, a) => {
              setParent(p);
              setAfter(a);
            }}
          />
        )}
        <p className={ui.hint}>
          Nested blocks move together. Choose a section and position, then
          confirm.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className={ui.primary}
            disabled={!target || blocked || loading}
          >
            Confirm move
          </button>
          <button type="button" className={ui.secondary} onClick={onCancel}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
