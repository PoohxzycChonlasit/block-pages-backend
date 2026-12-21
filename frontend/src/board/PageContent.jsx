import { useEffect, useRef } from 'react';
import { ui } from '../shared/ui.js';
import { PageSettings } from './PageSettings.jsx';
import { PageSharing } from './PageSharing.jsx';
import { BlockWorkspace } from './blocks/BlockWorkspace.jsx';

export function PageContent({
  page,
  pages,
  token,
  busy,
  error,
  notice,
  listFailed,
  onSave,
  onDelete,
  onReload,
  onAuthExpired
}) {
  const heading = useRef(null);
  const pageId = page?.id;

  useEffect(() => {
    if (pageId) heading.current?.focus();
  }, [pageId]);

  const canManage = Boolean(page?.permissions?.canManage);
  const canEdit = Boolean(page?.permissions?.canEdit);

  return (
    <section
      className={ui.panel + ' grid min-h-52 min-w-0 gap-4 wrap-anywhere'}
      aria-label="Page content"
      aria-busy={busy}
    >
      {busy && (
        <p role="status" className={ui.hint}>
          Loading...
        </p>
      )}
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      {notice && !busy && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}
      {page ? (
        <>
          <header className="grid gap-1">
            <h1 ref={heading} tabIndex={-1} className={ui.title}>
              {page.title}
            </h1>
            <p className={ui.hint}>
              {canManage
                ? 'Manage page'
                : canEdit
                  ? 'Editor'
                  : 'Viewer / Read-only'}{' '}
              / {page.published ? 'Published' : 'Private'}
            </p>
            {!!page.published && (
              <a
                className="w-fit text-sm font-medium text-emerald-800 underline"
                href={'?published=' + encodeURIComponent(page.id)}
                target="_blank"
                rel="noreferrer"
              >
                Open public preview (read-only)
              </a>
            )}
          </header>
          <BlockWorkspace
            page={page}
            pages={pages}
            token={token}
            canEdit={canEdit}
            onReload={onReload}
            onAuthExpired={onAuthExpired}
          />
          {canManage && (
            <div className="grid gap-3">
              <PageSettings
                page={page}
                busy={busy}
                onSave={onSave}
                onDelete={onDelete}
              />
              <PageSharing
                pageId={page.id}
                token={token}
                onAuthExpired={onAuthExpired}
              />
            </div>
          )}
        </>
      ) : (
        <div className="grid gap-4">
          <h1 className={ui.title}>Your board</h1>
          <p className={ui.muted}>
            {listFailed
              ? 'Retry loading pages from the sidebar.'
              : 'Choose a page from the list, or start with a blank page.'}
          </p>
          {!busy && !listFailed && (
            <>
              <ol className="grid list-decimal gap-2 pl-5 text-sm text-slate-700">
                <li>
                  <strong>Open or create a page.</strong> Your work starts in
                  the Pages list.
                </li>
                <li>
                  <strong>Add a block.</strong> Start with text, or choose a
                  checklist, image, or another type.
                </li>
                <li>
                  <strong>Share when ready.</strong> Page owners can invite
                  editors and viewers.
                </li>
              </ol>
              <button
                type="button"
                className={ui.primary + ' justify-self-start'}
                onClick={() =>
                  document.getElementById('new-page-title')?.focus()
                }
              >
                Start a new page
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
