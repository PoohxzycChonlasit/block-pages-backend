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
            <h1 className={ui.title}>{page.title}</h1>
            <p className={ui.hint}>
              {canManage
                ? 'Manage page'
                : canEdit
                  ? 'Editor'
                  : 'Viewer / Read-only'}{' '}
              / {page.published ? 'Published' : 'Private'}
            </p>
          </header>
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
          <BlockWorkspace
            page={page}
            pages={pages}
            token={token}
            canEdit={canEdit}
            onReload={onReload}
            onAuthExpired={onAuthExpired}
          />
        </>
      ) : (
        <>
          <h1 className={ui.title}>Your board</h1>
          <p className={ui.muted}>
            {listFailed
              ? 'Retry loading pages from the sidebar.'
              : 'Create a page or select an existing one to get started.'}
          </p>
        </>
      )}
    </section>
  );
}
