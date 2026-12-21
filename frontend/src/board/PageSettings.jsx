import { useState } from 'react';
import { ui } from '../shared/ui.js';
import { PAGE_TITLE_LIMIT } from './limits.js';
export function PageSettings({ page, busy, onSave, onDelete }) {
  const [title, setTitle] = useState(page.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const invalid =
    !title.trim() ||
    title.length > PAGE_TITLE_LIMIT ||
    title.trim() === page.title;
  return (
    <details className="rounded-xl border border-emerald-100 p-4">
      <summary className={ui.focus + ' cursor-pointer font-medium'}>
        Page settings
      </summary>
      <div className="mt-4 grid gap-4">
        <form
          className="grid items-end gap-2 sm:grid-cols-[1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!invalid) onSave({ title: title.trim() }, 'Page renamed.');
          }}
        >
          <label className={ui.label}>
            Rename page
            <input
              className={ui.field}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={PAGE_TITLE_LIMIT}
              required
            />
          </label>
          <button className={ui.secondary} disabled={busy || invalid}>
            Save title
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={ui.secondary}
            disabled={busy}
            onClick={() =>
              onSave(
                { published: !page.published },
                page.published ? 'Page made private.' : 'Page published.'
              )
            }
          >
            {page.published ? 'Unpublish page' : 'Publish page'}
          </button>
          {!!page.published && (
            <a
              className="text-emerald-800 underline"
              href={'?published=' + encodeURIComponent(page.id)}
              target="_blank"
              rel="noreferrer"
            >
              Open public page (read-only)
            </a>
          )}
          <button
            type="button"
            className={ui.secondary + ' text-red-800'}
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
          >
            Delete page
          </button>
        </div>
        {confirmDelete && (
          <div
            className={ui.error + ' grid gap-3'}
            role="group"
            aria-label="Confirm page deletion"
          >
            <p>
              Delete "{page.title}" and all its blocks? A deleted page cannot be
              restored.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={ui.secondary}
                onClick={() => setConfirmDelete(false)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className={ui.primary}
                onClick={onDelete}
                disabled={busy}
              >
                Delete permanently
              </button>
            </div>
          </div>
        )}
      </div>
    </details>
  );
}
