import { ui } from '../shared/ui.js';
import { PAGE_TITLE_LIMIT } from './limits.js';

export function PageSidebar({
  pages,
  selectedPageId,
  hasMore,
  listFailed,
  onRetry,
  title,
  busy,
  onTitleChange,
  onCreatePage,
  onOpenPage,
  onLoadMore
}) {
  const titleTooLong = title.length > PAGE_TITLE_LIMIT;

  return (
    <aside
      id="board-pages"
      className={ui.panel + ' min-w-0 grid gap-4 md:sticky md:top-4'}
    >
      <h2 className="text-base font-semibold">Pages</h2>
      <form className="grid gap-3" onSubmit={onCreatePage}>
        <label className={ui.label}>
          Page title
          <input
            id="new-page-title"
            className={ui.field}
            placeholder="e.g. Project notes"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            maxLength={PAGE_TITLE_LIMIT}
            aria-invalid={titleTooLong}
            aria-describedby={titleTooLong ? 'page-title-error' : undefined}
            required
          />
        </label>
        {titleTooLong && (
          <p id="page-title-error" role="alert" className={ui.hint}>
            Page titles can have up to {PAGE_TITLE_LIMIT} characters.
          </p>
        )}
        <button
          className={ui.primary}
          disabled={busy || !title.trim() || titleTooLong}
        >
          Create page
        </button>
      </form>

      <nav aria-label="Your pages">
        <ul className="grid list-none gap-2">
          {pages.map((page) => (
            <li key={page.id}>
              <button
                className={
                  ui.secondary +
                  ' w-full text-left wrap-anywhere aria-[current=page]:bg-emerald-200'
                }
                aria-current={selectedPageId === page.id ? 'page' : undefined}
                onClick={() => onOpenPage(page.id)}
                disabled={busy}
              >
                {page.title}
              </button>
            </li>
          ))}
        </ul>
        {hasMore && (
          <button
            className={ui.secondary + ' mt-3'}
            disabled={busy}
            onClick={onLoadMore}
          >
            Load more
          </button>
        )}
      </nav>

      {listFailed && (
        <button className={ui.secondary} onClick={onRetry} disabled={busy}>
          Retry loading pages
        </button>
      )}

      {!busy && !listFailed && pages.length === 0 && (
        <p className={ui.hint}>There are no pages yet.</p>
      )}
    </aside>
  );
}
