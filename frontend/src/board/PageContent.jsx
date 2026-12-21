import { Blocks } from './Blocks.jsx';
import { ui } from '../shared/ui.js';
import { TEXT_BLOCK_LIMIT } from './limits.js';

export function PageContent({
  selectedPage,
  session,
  text,
  busy,
  error,
  notice,
  listFailed,
  onTextChange,
  onAddText
}) {
  const textTooLong = text.length > TEXT_BLOCK_LIMIT;

  return (
    <section
      className={ui.panel + ' grid min-h-52 min-w-0 gap-3 wrap-anywhere'}
      aria-label="Page content"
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

      {selectedPage ? (
        <>
          <h1 className={ui.title}>{selectedPage.title}</h1>
          <p className={ui.hint}>
            {selectedPage.owner === session.id ? 'Your page' : 'Shared page'}
            {' / '}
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
                maxLength={TEXT_BLOCK_LIMIT}
                aria-invalid={textTooLong}
                aria-describedby={textTooLong ? 'text-block-error' : undefined}
                rows={3}
                placeholder="Write a short note..."
                required
              />
            </label>
            {textTooLong && (
              <p id="text-block-error" role="alert" className={ui.hint}>
                Text blocks can have up to {TEXT_BLOCK_LIMIT} characters.
              </p>
            )}
            <button
              className={ui.primary + ' justify-self-start'}
              disabled={busy || !text.trim() || textTooLong}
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
            {listFailed
              ? 'Retry loading pages from the sidebar.'
              : 'Create a page or select an existing one to get started.'}
          </p>
        </>
      )}
    </section>
  );
}
