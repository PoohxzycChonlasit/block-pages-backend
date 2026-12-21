import { useEffect, useRef, useState } from 'react';
import { request } from '../../shared/api.js';
import { ui } from '../../shared/ui.js';
import { Blocks } from '../Blocks.jsx';
import { BlockEditor } from './BlockEditor.jsx';
import { MoveBlock } from './MoveBlock.jsx';
import { labelFor } from './model.js';

const urlFor = (block) => '/blocks/' + encodeURIComponent(block.id);
const printDate = (value) => new Date(value).toLocaleString();

function History({ entries }) {
  if (!entries.length) return <p className={ui.hint}>No revisions recorded.</p>;
  return (
    <ol className="grid gap-2">
      {[...entries].reverse().map((item, i) => (
        <li key={i} className="rounded-lg border border-slate-200 p-3">
          <p>
            {item.before && item.after
              ? 'Changed'
              : item.after
                ? 'Added or restored'
                : 'Deleted'}
          </p>
          <p className={ui.hint}>
            {printDate(item.at)} · {item.actorName ?? item.uid}
          </p>
          <details>
            <summary className={ui.hint + ' w-fit cursor-pointer ' + ui.focus}>
              View before and after
            </summary>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <strong>Before</strong>
                <pre className="whitespace-pre-wrap wrap-anywhere">
                  {item.before ? JSON.stringify(item.before, null, 2) : 'None'}
                </pre>
              </div>
              <div>
                <strong>After</strong>
                <pre className="whitespace-pre-wrap wrap-anywhere">
                  {item.after ? JSON.stringify(item.after, null, 2) : 'None'}
                </pre>
              </div>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

function Trash({ items, busy, onRestore }) {
  if (!items.length)
    return <p className={ui.hint}>No blocks available to restore.</p>;
  return (
    <ul className="grid gap-2">
      {items.map((block) => {
        const until = block.restoreUntil;
        const expired = until && new Date(until).getTime() < Date.now();
        return (
          <li
            key={block.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
          >
            <div>
              <p>{labelFor(block)}</p>
              {until && (
                <p className={ui.hint}>
                  {expired
                    ? 'Recovery expired'
                    : 'Restore before ' + printDate(until)}
                </p>
              )}
            </div>
            <button
              type="button"
              className={ui.secondary}
              disabled={busy || expired}
              onClick={() => onRestore(block)}
            >
              Restore block
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function BlockWorkspace({
  page,
  pages = [],
  token,
  canEdit,
  onReload,
  onAuthExpired
}) {
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [conflict, setConflict] = useState(false);
  const [records, setRecords] = useState([]);
  const [reloadNeeded, setReloadNeeded] = useState(false);
  const actionPanel = useRef(null);
  const actionBusy = busy || conflict || reloadNeeded;
  const close = () => setAction(null);

  useEffect(() => {
    if (action) actionPanel.current?.focus();
  }, [action]);

  function start(type, block, initialType) {
    setError('');
    setNotice('');
    setConflict(false);
    setRecords([]);
    setAction({ type, block, initialType });
  }

  function handleError(e) {
    if (e.status === 401) onAuthExpired?.();
    else if (e.status === 409 && /changed|version|reload/i.test(e.message)) {
      setConflict(true);
      setError(
        'This block was changed by another editor. Reload the page before trying again.'
      );
    } else setError(e.message);
  }

  async function reload() {
    setBusy(true);
    try {
      await onReload?.(page.id);
      setConflict(false);
      setReloadNeeded(false);
      setError('');
      close();
      setNotice('Page reloaded.');
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(false);
    }
  }

  async function save(path, method, body, success) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await request(path, { method, token, body });
      close();
      setNotice(success);
      try {
        await onReload?.(page.id);
      } catch (e) {
        setReloadNeeded(true);
        if (e.status === 401) onAuthExpired?.();
        else
          setError(
            'The change was saved, but the page could not refresh. Reload the page to see it.'
          );
      }
      return true;
    } catch (e) {
      handleError(e);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function load(type, block) {
    start(type, block);
    setBusy(true);
    try {
      const path =
        type === 'history'
          ? urlFor(block) + '/history'
          : '/pages/' + encodeURIComponent(page.id) + '/deleted-blocks';
      const result = await request(path, { token });
      setRecords(Array.isArray(result) ? result : (result.items ?? []));
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(false);
    }
  }

  function renderActions(block) {
    return (
      <details className="mt-2 text-sm">
        <summary
          className={ui.hint + ' cursor-pointer w-fit ' + ui.focus}
          aria-label={'Block actions for ' + labelFor(block)}
        >
          Block actions
        </summary>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            className={ui.secondary}
            type="button"
            disabled={actionBusy}
            onClick={() => start('edit', block)}
          >
            Edit
          </button>
          <button
            className={ui.secondary}
            type="button"
            disabled={actionBusy}
            onClick={() => start('move', block)}
          >
            Move
          </button>
          <button
            className={ui.secondary}
            type="button"
            disabled={actionBusy}
            onClick={() => start('delete', block)}
          >
            Delete
          </button>
          <button
            className={ui.secondary}
            type="button"
            disabled={actionBusy}
            onClick={() => load('history', block)}
          >
            History
          </button>
        </div>
      </details>
    );
  }

  const showEditor =
    action && (action.type === 'new' || action.type === 'edit');
  const block = action?.block;
  return (
    <section aria-label="Content blocks" className="grid gap-4">
      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={ui.primary}
            disabled={actionBusy}
            onClick={() => start('new')}
          >
            New block
          </button>
          <button
            type="button"
            className={ui.secondary}
            disabled={actionBusy}
            onClick={() => load('trash')}
          >
            Recently deleted
          </button>
        </div>
      )}
      <div aria-live="polite">
        {notice && (
          <p
            className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
            role="status"
          >
            {notice}
          </p>
        )}
        {busy && (
          <p className={ui.hint} role="status">
            Working...
          </p>
        )}
      </div>
      {error && (
        <p className={ui.error} role="alert">
          {error}
        </p>
      )}
      {(conflict || reloadNeeded) && (
        <button
          type="button"
          className={ui.secondary + ' justify-self-start'}
          disabled={busy}
          onClick={reload}
        >
          Reload page
        </button>
      )}
      {canEdit && action && (
        <div
          role="region"
          aria-label="Selected block action"
          tabIndex={-1}
          ref={actionPanel}
          className="grid gap-2"
        >
          {block && <p className={ui.hint}>{labelFor(block)}</p>}
          {showEditor && (
            <BlockEditor
              key={block?.id ?? action.initialType ?? 'new'}
              initialType={action.initialType}
              page={page}
              block={block}
              busy={actionBusy}
              onSave={save}
              onCancel={close}
            />
          )}
          {action.type === 'move' && (
            <MoveBlock
              key={block.id}
              block={block}
              page={page}
              pages={pages}
              token={token}
              busy={actionBusy}
              onSave={save}
              onCancel={close}
              onAuthExpired={onAuthExpired}
            />
          )}
          {action.type === 'delete' && (
            <div className="grid gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
              <p>
                Delete this block
                {block.children?.length ? ' and its nested blocks' : ''}? You
                can restore it for up to 7 days.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={ui.secondary} onClick={close}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={ui.primary}
                  disabled={actionBusy}
                  onClick={() =>
                    save(
                      urlFor(block),
                      'DELETE',
                      { version: block.version },
                      'Block deleted. Open Recently deleted to restore it.'
                    )
                  }
                >
                  Confirm delete
                </button>
              </div>
            </div>
          )}
          {(action.type === 'trash' || action.type === 'history') && (
            <div className="grid gap-3 rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">
                  {action.type === 'trash'
                    ? 'Recently deleted'
                    : 'Block history'}
                </h2>
                <button
                  type="button"
                  className={ui.secondary}
                  disabled={busy}
                  onClick={close}
                >
                  Close
                </button>
              </div>
              {!busy &&
                !error &&
                (action.type === 'trash' ? (
                  <Trash
                    items={records}
                    busy={actionBusy}
                    onRestore={(item) =>
                      save(
                        urlFor(item) + '/restore',
                        'POST',
                        undefined,
                        'Block restored.'
                      )
                    }
                  />
                ) : (
                  <History entries={records} />
                ))}
            </div>
          )}
        </div>
      )}
      {page.blocks.length ? (
        <Blocks
          blocks={page.blocks}
          token={token}
          renderActions={canEdit ? renderActions : undefined}
        />
      ) : (
        <div className="grid gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className={ui.muted}>
            {canEdit
              ? 'This page is empty. Choose what to add first.'
              : 'This page has no blocks yet.'}
          </p>
          {canEdit && !action && (
            <div className="flex flex-wrap gap-2">
              {[
                ['text', 'Add text'],
                ['checklist', 'Add checklist'],
                ['image', 'Add image']
              ].map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  className={ui.secondary}
                  disabled={actionBusy}
                  onClick={() => start('new', undefined, type)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
