import { Blocks } from './Blocks.jsx';
import { ui } from '../shared/ui.js';

export function PageContent({
  selectedPage,
  session,
  text,
  busy,
  error,
  onTextChange,
  onAddText
}) {
  return (
    <section
      className={ui.panel + ' grid min-h-52 min-w-0 gap-3 wrap-anywhere'}
      aria-label="Page content"
    >
      {busy && (
        <p role="status" className={ui.hint}>
          Working…
        </p>
      )}
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}

      {selectedPage ? (
        <>
          <h1 className={ui.title}>{selectedPage.title}</h1>
          <p className={ui.hint}>
            {selectedPage.owner === session.id ? 'Your page' : 'Shared page'} ·{' '}
            {selectedPage.published ? 'Published' : 'Private'}
          </p>
          {selectedPage.blocks.length > 0 ? (
            <Blocks blocks={selectedPage.blocks} token={session.token} />
          ) : (
            <p className={ui.muted}>This page has no blocks yet.</p>
          )}

          <form
            className="mt-2 grid gap-3 border-t border-emerald-200 pt-4"
            onSubmit={onAddText}
          >
            <label className={ui.label}>
              New text block
              <textarea
                className={ui.field + ' resize-y'}
                value={text}
                onChange={(event) => onTextChange(event.target.value)}
                maxLength={10000}
                rows={3}
                required
              />
            </label>
            <button
              className={ui.primary + ' justify-self-start'}
              disabled={busy || !text.trim()}
            >
              Add text
            </button>
            {selectedPage.owner !== session.id && session.role !== 'admin' && (
              <p className={ui.hint}>
                Only editors can add text to a shared page.
              </p>
            )}
          </form>
        </>
      ) : (
        <>
          <h1 className={ui.title}>Your board</h1>
          <p className={ui.muted}>
            Open a page from the list or create one to get started.
          </p>
        </>
      )}
    </section>
  );
}
