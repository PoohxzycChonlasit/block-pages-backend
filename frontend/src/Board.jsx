import { useEffect, useState } from 'react';
import { request } from './api.js';
import { Blocks } from './Blocks.jsx';

const PAGE_SIZE = 20;
const pagePath = (id) => '/pages/' + encodeURIComponent(id);

function listPages(token, offset = 0, signal) {
  return request('/pages?limit=' + PAGE_SIZE + '&offset=' + offset, {
    token,
    signal
  });
}

export function Board({ session, onSignOut }) {
  const { token } = session;
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    listPages(token, 0, controller.signal)
      .then(({ items }) => {
        setPages(items);
        setHasMore(items.length === PAGE_SIZE);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401)
          onSignOut('Your session expired. Sign in again.');
        else setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });

    return () => controller.abort();
  }, [token, onSignOut]);

  async function run(action) {
    setBusy(true);
    setError('');

    try {
      await action();
    } catch (error) {
      if (error.status === 401)
        onSignOut('Your session expired. Sign in again.');
      else setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function openPage(id) {
    run(async () => {
      const page = await request(pagePath(id), { token });
      setSelectedPage(page);
      setText('');
    });
  }

  function loadMore() {
    run(async () => {
      const { items } = await listPages(token, pages.length);
      setPages([...pages, ...items]);
      setHasMore(items.length === PAGE_SIZE);
    });
  }

  function createPage(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    run(async () => {
      const page = await request('/pages', {
        token,
        method: 'POST',
        body: { title: cleanTitle }
      });
      const { items } = await listPages(token);
      setPages(items);
      setHasMore(items.length === PAGE_SIZE);
      setSelectedPage({ ...page, blocks: [] });
      setTitle('');
      setText('');
    });
  }

  function addText(event) {
    event.preventDefault();
    const cleanText = text.trim();
    if (!selectedPage || !cleanText) return;

    run(async () => {
      const path = pagePath(selectedPage.id);
      const lastBlock = selectedPage.blocks.at(-1);
      const body = { type: 'text', data: { text: cleanText } };
      if (lastBlock) body.after = lastBlock.id;

      await request(path + '/blocks', { token, method: 'POST', body });
      setText('');
      setSelectedPage(await request(path, { token }));
    });
  }

  function signOut() {
    run(async () => {
      await request('/logout', { token, method: 'POST' });
      onSignOut();
    });
  }

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">Workspace</p>
          <p className="brand">Block Pages</p>
        </div>
        <button className="secondary" onClick={signOut} disabled={busy}>
          Sign out
        </button>
      </header>

      <main className="workspace">
        <aside className="panel">
          <h2>Pages</h2>
          <form className="stack" onSubmit={createPage}>
            <label>
              Page title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
              />
            </label>
            <button disabled={busy || !title.trim()}>Create page</button>
          </form>

          <nav aria-label="Your pages">
            <ul className="page-list">
              {pages.map((page) => (
                <li key={page.id}>
                  <button
                    className="page-link"
                    aria-current={
                      selectedPage?.id === page.id ? 'page' : undefined
                    }
                    onClick={() => openPage(page.id)}
                    disabled={busy}
                  >
                    {page.title}
                  </button>
                </li>
              ))}
            </ul>
            {hasMore && (
              <button className="secondary" disabled={busy} onClick={loadMore}>
                Load more
              </button>
            )}
          </nav>

          {!busy && pages.length === 0 && (
            <p className="hint">There are no pages yet.</p>
          )}
        </aside>

        <section className="panel content" aria-label="Page content">
          {busy && (
            <p role="status" className="hint">
              Working…
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}

          {selectedPage ? (
            <>
              <h1>{selectedPage.title}</h1>
              <p className="hint">
                {selectedPage.owner === session.id
                  ? 'Your page'
                  : 'Shared page'}{' '}
                · {selectedPage.published ? 'Published' : 'Private'}
              </p>
              {selectedPage.blocks.length > 0 ? (
                <Blocks blocks={selectedPage.blocks} token={token} />
              ) : (
                <p className="muted">This page has no blocks yet.</p>
              )}

              <form className="stack add-block" onSubmit={addText}>
                <label>
                  New text block
                  <textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    maxLength={10000}
                    rows={3}
                    required
                  />
                </label>
                <button disabled={busy || !text.trim()}>Add text</button>
                {selectedPage.owner !== session.id &&
                  session.role !== 'admin' && (
                    <p className="hint">
                      Only editors can add text to a shared page.
                    </p>
                  )}
              </form>
            </>
          ) : (
            <>
              <h1>Your board</h1>
              <p className="muted">
                Open a page from the list or create one to get started.
              </p>
            </>
          )}
        </section>
      </main>
    </>
  );
}
