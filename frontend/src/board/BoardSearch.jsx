import { useRef, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
function preview(block) {
  const { text, title, body, alt, caption, items } = block.data ?? {};
  return (
    text ||
    title ||
    body ||
    alt ||
    caption ||
    items?.map((item) => item.text).join(', ') ||
    block.type
  ).slice(0, 160);
}
export function BoardSearch({ token, pages, disabled, onOpen, onAuthExpired }) {
  const disclosure = useRef(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function search(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value || value.length > 100) return;
    setBusy(true);
    setError('');
    setResults(null);
    try {
      setResults(
        await request('/search?q=' + encodeURIComponent(value), { token })
      );
    } catch (failure) {
      if (failure.status === 401) onAuthExpired();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details
      ref={disclosure}
      className="group rounded-xl border border-emerald-200 bg-white px-3"
    >
      <summary
        className={
          ui.focus +
          ' min-h-11 cursor-pointer content-center text-sm font-medium text-emerald-900'
        }
      >
        Search workspace
      </summary>
      <section className="grid gap-3 pb-3" aria-label="Search workspace">
        <form
          className="grid items-end gap-2 sm:grid-cols-[1fr_auto]"
          onSubmit={search}
        >
          <label className={ui.label}>
            Search blocks
            <input
              className={ui.field}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={100}
              placeholder="Search pages you can access"
            />
          </label>
          <button
            className={ui.secondary}
            disabled={
              busy || disabled || !query.trim() || query.trim().length > 100
            }
          >
            {busy ? 'Searching...' : 'Search'}
          </button>
        </form>
        {error && (
          <p role="alert" className={ui.error}>
            {error}
          </p>
        )}
        {results && (
          <>
            <p role="status" className={ui.hint}>
              {results.length
                ? results.length + ' matching block(s).'
                : 'No matching blocks.'}
            </p>
            {!!results.length && (
              <ul className="grid max-h-72 gap-2 overflow-y-auto">
                {results.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      className={ui.secondary + ' w-full break-words text-left'}
                      disabled={disabled}
                      onClick={() => {
                        disclosure.current.open = false;
                        onOpen(result.page);
                      }}
                    >
                      <span className="block font-semibold">
                        {pages.find((page) => page.id === result.page)?.title ??
                          'Open matching page'}
                      </span>
                      <span className={ui.hint}>{preview(result)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </details>
  );
}
