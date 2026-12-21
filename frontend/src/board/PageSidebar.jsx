import { ui } from '../shared/ui.js';

export function PageSidebar({
  pages,
  selectedPageId,
  hasMore,
  title,
  busy,
  onTitleChange,
  onCreatePage,
  onOpenPage,
  onLoadMore
}) {
  return (
    <aside className={ui.panel + ' min-w-0 grid gap-4'}>
      <h2 className="text-xl font-semibold">Pages</h2>
      <form className="grid gap-3" onSubmit={onCreatePage}>
        <label className={ui.label}>
          Page title
          <input
            className={ui.field}
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            maxLength={200}
            required
          />
        </label>
        <button className={ui.primary} disabled={busy || !title.trim()}>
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

      {!busy && pages.length === 0 && (
        <p className={ui.hint}>There are no pages yet.</p>
      )}
    </aside>
  );
}
